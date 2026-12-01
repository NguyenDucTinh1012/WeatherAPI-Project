using BackEnd.DTOs;
using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Extensions.Caching.Memory;

namespace BackEnd.Services;

public sealed class OpenStreetMapLocationSearchService : ILocationSearchService
{
    private static readonly SemaphoreSlim NominatimRequestGate = new(1, 1);
    private static DateTimeOffset _lastNominatimRequest = DateTimeOffset.MinValue;
    private static readonly TimeSpan CacheDuration = TimeSpan.FromDays(7);
    private static readonly TimeSpan MinimumNominatimInterval = TimeSpan.FromSeconds(1);
    private const int ResultLimit = 5;

    private readonly HttpClient _nominatimClient;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly IMemoryCache _memoryCache;

    public OpenStreetMapLocationSearchService(
        HttpClient nominatimClient,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        IMemoryCache memoryCache)
    {
        _nominatimClient = nominatimClient;
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _memoryCache = memoryCache;
    }

    public async Task<IReadOnlyList<LocationSearchResultDTO>> SearchAsync(
        string query,
        CancellationToken cancellationToken)
    {
        var normalizedQuery = query.Trim();
        if (normalizedQuery.Length < 2)
        {
            return Array.Empty<LocationSearchResultDTO>();
        }

        var cacheKey = $"location-search:{normalizedQuery.ToUpperInvariant()}";
        if (_memoryCache.TryGetValue(
                cacheKey,
                out IReadOnlyList<LocationSearchResultDTO>? cachedResults))
        {
            return cachedResults ?? Array.Empty<LocationSearchResultDTO>();
        }

        var results = await SearchOpenStreetMapAsync(
            normalizedQuery,
            cancellationToken);

        if (results.Count == 0)
        {
            results = await SearchGeoNamesAsync(
                normalizedQuery,
                cancellationToken);
        }

        _memoryCache.Set(cacheKey, results, CacheDuration);
        return results;
    }

    private async Task<IReadOnlyList<LocationSearchResultDTO>> SearchOpenStreetMapAsync(
        string query,
        CancellationToken cancellationToken)
    {
        await NominatimRequestGate.WaitAsync(cancellationToken);
        try
        {
            var elapsed = DateTimeOffset.UtcNow - _lastNominatimRequest;
            var remainingDelay = MinimumNominatimInterval - elapsed;
            if (remainingDelay > TimeSpan.Zero)
            {
                await Task.Delay(remainingDelay, cancellationToken);
            }

            var countryRestriction = IsAdministrativeVietnamQuery(query)
                ? "&countrycodes=vn"
                : string.Empty;
            var requestUri =
                "search?format=jsonv2&addressdetails=1&limit=5" +
                $"&accept-language=vi&q={Uri.EscapeDataString(query)}" +
                countryRestriction;

            _lastNominatimRequest = DateTimeOffset.UtcNow;
            using var response = await _nominatimClient.GetAsync(
                requestUri,
                cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    $"Nominatim returned HTTP {(int)response.StatusCode}.",
                    null,
                    response.StatusCode);
            }

            await using var content = await response.Content.ReadAsStreamAsync(
                cancellationToken);
            using var document = await JsonDocument.ParseAsync(
                content,
                cancellationToken: cancellationToken);

            if (document.RootElement.ValueKind != JsonValueKind.Array)
            {
                throw new JsonException(
                    "Nominatim returned an unexpected response.");
            }

            return document.RootElement
                .EnumerateArray()
                .Select(MapNominatimResult)
                .Where(result => result is not null)
                .Select(result => result!)
                .Take(ResultLimit)
                .ToArray();
        }
        finally
        {
            NominatimRequestGate.Release();
        }
    }

    private async Task<IReadOnlyList<LocationSearchResultDTO>> SearchGeoNamesAsync(
        string query,
        CancellationToken cancellationToken)
    {
        var username = _configuration["GeoNames:Username"];
        if (string.IsNullOrWhiteSpace(username))
        {
            return Array.Empty<LocationSearchResultDTO>();
        }

        var countryRestriction = IsAdministrativeVietnamQuery(query)
            ? "&country=VN"
            : string.Empty;
        var requestUri =
            "searchJSON?maxRows=5&lang=vi" +
            $"&q={Uri.EscapeDataString(query)}" +
            $"&username={Uri.EscapeDataString(username)}" +
            countryRestriction;
        var client = _httpClientFactory.CreateClient("GeoNames");
        using var response = await client.GetAsync(requestUri, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            throw new HttpRequestException(
                $"GeoNames returned HTTP {(int)response.StatusCode}.",
                null,
                response.StatusCode);
        }

        await using var content = await response.Content.ReadAsStreamAsync(
            cancellationToken);
        using var document = await JsonDocument.ParseAsync(
            content,
            cancellationToken: cancellationToken);

        if (!document.RootElement.TryGetProperty("geonames", out var locations)
            || locations.ValueKind != JsonValueKind.Array)
        {
            return Array.Empty<LocationSearchResultDTO>();
        }

        return locations
            .EnumerateArray()
            .Select(MapGeoNamesResult)
            .Where(result => result is not null)
            .Select(result => result!)
            .Take(ResultLimit)
            .ToArray();
    }

    private static LocationSearchResultDTO? MapNominatimResult(
        JsonElement element)
    {
        var latitude = ReadNumber(element, "lat");
        var longitude = ReadNumber(element, "lon");
        var displayName = ReadString(element, "display_name");
        if (latitude is null || longitude is null
            || string.IsNullOrWhiteSpace(displayName))
        {
            return null;
        }

        var name = ReadString(element, "name");
        if (string.IsNullOrWhiteSpace(name))
        {
            name = displayName.Split(',', 2)[0].Trim();
        }

        var country = element.TryGetProperty("address", out var address)
            ? ReadString(address, "country")
            : string.Empty;

        return new LocationSearchResultDTO(
            name,
            displayName,
            country,
            latitude.Value,
            longitude.Value,
            "OpenStreetMap");
    }

    private static LocationSearchResultDTO? MapGeoNamesResult(
        JsonElement element)
    {
        var latitude = ReadNumber(element, "lat");
        var longitude = ReadNumber(element, "lng");
        var name = ReadString(element, "name");
        if (latitude is null || longitude is null || string.IsNullOrWhiteSpace(name))
        {
            return null;
        }

        var addressParts = new[]
        {
            name,
            ReadString(element, "adminName2"),
            ReadString(element, "adminName1"),
            ReadString(element, "countryName")
        }.Where(part => !string.IsNullOrWhiteSpace(part));

        return new LocationSearchResultDTO(
            name,
            string.Join(", ", addressParts),
            ReadString(element, "countryName"),
            latitude.Value,
            longitude.Value,
            "GeoNames");
    }

    private static bool IsAdministrativeVietnamQuery(string query)
    {
        return Regex.IsMatch(
            query,
            @"\b(thôn|thon|tổ|to|xã|xa|phường|phuong|huyện|huyen|quận|quan|tỉnh|tinh)\b|thành\s+phố|thanh\s+pho",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
    }

    private static string ReadString(JsonElement parent, string propertyName)
    {
        return parent.ValueKind == JsonValueKind.Object
               && parent.TryGetProperty(propertyName, out var value)
               && value.ValueKind == JsonValueKind.String
            ? value.GetString() ?? string.Empty
            : string.Empty;
    }

    private static double? ReadNumber(JsonElement parent, string propertyName)
    {
        if (parent.ValueKind != JsonValueKind.Object
            || !parent.TryGetProperty(propertyName, out var value))
        {
            return null;
        }

        if (value.ValueKind == JsonValueKind.Number
            && value.TryGetDouble(out var number)
            && double.IsFinite(number))
        {
            return number;
        }

        if (value.ValueKind == JsonValueKind.String
            && double.TryParse(
                value.GetString(),
                NumberStyles.Float,
                CultureInfo.InvariantCulture,
                out number)
            && double.IsFinite(number))
        {
            return number;
        }

        return null;
    }
}

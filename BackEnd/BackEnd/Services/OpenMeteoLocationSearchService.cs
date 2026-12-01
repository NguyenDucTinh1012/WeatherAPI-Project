using BackEnd.DTOs;
using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Extensions.Caching.Memory;

namespace BackEnd.Services;

public sealed class OpenMeteoLocationSearchService : ILocationSearchService
{
    private static readonly TimeSpan CacheDuration = TimeSpan.FromDays(7);
    private const int ResultLimit = 10;

    private readonly HttpClient _geocodingClient;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly IMemoryCache _memoryCache;

    public OpenMeteoLocationSearchService(
        HttpClient geocodingClient,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        IMemoryCache memoryCache)
    {
        _geocodingClient = geocodingClient;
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

        var results = await SearchOpenMeteoAsync(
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

    private async Task<IReadOnlyList<LocationSearchResultDTO>> SearchOpenMeteoAsync(
        string query,
        CancellationToken cancellationToken)
    {
        var countryRestriction = IsAdministrativeVietnamQuery(query)
            ? "&countryCode=VN"
            : string.Empty;
        var requestUri =
            $"search?name={Uri.EscapeDataString(query)}" +
            $"&count={ResultLimit}&language=vi&format=json" +
            countryRestriction;
        using var response = await _geocodingClient.GetAsync(
            requestUri,
            cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            throw new HttpRequestException(
                $"Open-Meteo Geocoding returned HTTP {(int)response.StatusCode}.",
                null,
                response.StatusCode);
        }

        await using var content = await response.Content.ReadAsStreamAsync(
            cancellationToken);
        using var document = await JsonDocument.ParseAsync(
            content,
            cancellationToken: cancellationToken);

        if (document.RootElement.ValueKind != JsonValueKind.Object)
        {
            throw new JsonException(
                "Open-Meteo Geocoding returned an unexpected response.");
        }

        if (!document.RootElement.TryGetProperty("results", out var locations)
            || locations.ValueKind == JsonValueKind.Null)
        {
            return Array.Empty<LocationSearchResultDTO>();
        }

        if (locations.ValueKind != JsonValueKind.Array)
        {
            throw new JsonException(
                "Open-Meteo Geocoding returned an unexpected results value.");
        }

        return locations
            .EnumerateArray()
            .Select(MapOpenMeteoResult)
            .Where(result => result is not null)
            .Select(result => result!)
            .Take(ResultLimit)
            .ToArray();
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
            .Take(5)
            .ToArray();
    }

    private static LocationSearchResultDTO? MapOpenMeteoResult(
        JsonElement element)
    {
        var latitude = ReadNumber(element, "latitude");
        var longitude = ReadNumber(element, "longitude");
        var name = ReadString(element, "name");
        if (latitude is null || longitude is null || string.IsNullOrWhiteSpace(name))
        {
            return null;
        }

        var country = ReadString(element, "country");
        var displayParts = new[]
        {
            name,
            ReadString(element, "admin1"),
            ReadString(element, "admin2"),
            ReadString(element, "admin3"),
            ReadString(element, "admin4"),
            country
        }
        .Where(part => !string.IsNullOrWhiteSpace(part))
        .Distinct(StringComparer.CurrentCultureIgnoreCase);

        return new LocationSearchResultDTO(
            name,
            string.Join(", ", displayParts),
            country,
            latitude.Value,
            longitude.Value,
            "Open-Meteo");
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

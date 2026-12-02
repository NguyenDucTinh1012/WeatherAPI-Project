using BackEnd.DTOs;
using System.Globalization;
using System.Text.Json;

namespace BackEnd.Services
{
    public class WeatherService : IWeatherService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public WeatherService(
            HttpClient httpClient,
            IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        // Lấy API Key từ cấu hình
        private string GetApiKey()
        {
            var apiKey = _configuration["OpenWeather:ApiKey"];

            if (string.IsNullOrWhiteSpace(apiKey))
            {
                throw new InvalidOperationException(
                    "OpenWeather API Key chưa được cấu hình.");
            }

            return apiKey;
        }

        // Gửi request và lấy JSON từ OpenWeather
        private async Task<JsonDocument> GetWeatherDataAsync(
            string endpoint,
            CancellationToken cancellationToken = default)
        {
            var apiKey = GetApiKey();

            var url = $"{endpoint}&appid={Uri.EscapeDataString(apiKey)}";

            var response = await _httpClient.GetAsync(url, cancellationToken);

            if (response.StatusCode == System.Net.HttpStatusCode.NotFound)
            {
                throw new KeyNotFoundException(
                    "Không tìm thấy thành phố.");
            }

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    $"OpenWeather trả về lỗi: {(int)response.StatusCode}",
                    null,
                    response.StatusCode);
            }

            var json = await response.Content.ReadAsStringAsync(cancellationToken);

            return JsonDocument.Parse(json);
        }

        // Lấy thời tiết theo tên thành phố
        public async Task<WeatherResponseDTO<CurrentWeatherDTO>>
            GetCurrentWeatherByCityAsync(
                string city,
                CancellationToken cancellationToken)
        {
            var url =
                $"weather?q={Uri.EscapeDataString(city)}&units=metric&lang=vi";

            using var document = await GetWeatherDataAsync(url, cancellationToken);

            var data = MapCurrentWeather(document.RootElement);

            return new WeatherResponseDTO<CurrentWeatherDTO>
            {
                Success = true,
                Message = "Lấy dữ liệu thời tiết thành công.",
                Data = data,
                StatusCode = 200
            };
        }

        // Lấy thời tiết theo tọa độ GPS
        public async Task<WeatherResponseDTO<CurrentWeatherDTO>>
            GetCurrentWeatherByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken)
        {
            var url =
                $"weather?lat={lat.ToString("R", CultureInfo.InvariantCulture)}" +
                $"&lon={lon.ToString("R", CultureInfo.InvariantCulture)}" +
                "&units=metric&lang=vi";

            using var document = await GetWeatherDataAsync(url, cancellationToken);

            var data = MapCurrentWeather(document.RootElement);
            data.Latitude = lat;
            data.Longitude = lon;

            return new WeatherResponseDTO<CurrentWeatherDTO>
            {
                Success = true,
                Message = "Lấy dữ liệu thời tiết theo vị trí thành công.",
                Data = data,
                StatusCode = 200
            };
        }

        public async Task<WeatherResponseDTO<AirQualityDTO>>
            GetAirQualityByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken)
        {
            var apiKey = GetApiKey();
            var latitude = lat.ToString("R", CultureInfo.InvariantCulture);
            var longitude = lon.ToString("R", CultureInfo.InvariantCulture);
            var url =
                $"air_pollution?lat={latitude}&lon={longitude}" +
                $"&appid={Uri.EscapeDataString(apiKey)}";

            using var response = await _httpClient.GetAsync(url, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    $"OpenWeather Air Pollution trả về lỗi: {(int)response.StatusCode}",
                    null,
                    response.StatusCode);
            }

            var json = await response.Content.ReadAsStringAsync(cancellationToken);
            using var document = JsonDocument.Parse(json);
            var item = document.RootElement.GetProperty("list")[0];
            var components = item.GetProperty("components");
            var main = item.GetProperty("main");
            var data = new AirQualityDTO(
                main.GetProperty("aqi").GetInt32(),
                DateTimeOffset.FromUnixTimeSeconds(
                    item.GetProperty("dt").GetInt64()),
                components.GetProperty("co").GetDouble(),
                components.GetProperty("no").GetDouble(),
                components.GetProperty("no2").GetDouble(),
                components.GetProperty("o3").GetDouble(),
                components.GetProperty("so2").GetDouble(),
                components.GetProperty("pm2_5").GetDouble(),
                components.GetProperty("pm10").GetDouble(),
                components.GetProperty("nh3").GetDouble());

            return new WeatherResponseDTO<AirQualityDTO>
            {
                Success = true,
                Message = "Lấy dữ liệu chất lượng không khí thành công.",
                Data = data,
                StatusCode = 200
            };
        }

        public async Task<WeatherResponseDTO<PollenForecastDTO>>
            GetPollenForecastByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken)
        {
            if (!double.IsFinite(lat) || lat < -90 || lat > 90
                || !double.IsFinite(lon) || lon < -180 || lon > 180)
            {
                throw new ArgumentOutOfRangeException(
                    nameof(lat),
                    "Tọa độ không hợp lệ.");
            }

            var latitude = lat.ToString("R", CultureInfo.InvariantCulture);
            var longitude = lon.ToString("R", CultureInfo.InvariantCulture);
            var url =
                "https://air-quality-api.open-meteo.com/v1/air-quality" +
                $"?latitude={latitude}&longitude={longitude}" +
                "&hourly=alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen" +
                "&timezone=auto&forecast_days=4";
            using var document = await GetOpenMeteoDataAsync(
                url,
                cancellationToken);

            var root = document.RootElement;
            var hourly = root.GetProperty("hourly");
            var times = hourly.GetProperty("time");
            var utcOffset = TimeSpan.FromSeconds(
                root.GetProperty("utc_offset_seconds").GetInt32());
            var now = DateTimeOffset.UtcNow;
            var forecastEnd = now.AddHours(24);
            var pollenTypes = new[]
            {
                ("alder_pollen", "Alder"),
                ("birch_pollen", "Bạch dương"),
                ("grass_pollen", "Cỏ"),
                ("mugwort_pollen", "Ngải cứu"),
                ("olive_pollen", "Ô liu"),
                ("ragweed_pollen", "Cỏ phấn hương")
            };
            var results = new List<PollenTypeForecastDTO>();

            foreach (var (propertyName, displayName) in pollenTypes)
            {
                double? peak = null;
                DateTimeOffset? peakAt = null;
                var values = hourly.GetProperty(propertyName);

                for (var index = 0; index < times.GetArrayLength(); index++)
                {
                    var date = ParseLocalForecastTime(
                        ReadArrayString(times, index),
                        utcOffset);
                    if (date < now || date > forecastEnd)
                    {
                        continue;
                    }

                    var value = ReadOptionalArrayDouble(values, index);
                    if (value.HasValue && (!peak.HasValue || value.Value > peak.Value))
                    {
                        peak = value.Value;
                        peakAt = date;
                    }
                }

                if (peak.HasValue && peakAt.HasValue)
                {
                    results.Add(new PollenTypeForecastDTO(
                        displayName,
                        peak.Value,
                        peakAt.Value));
                }
            }

            var isAvailable = results.Count > 0;
            var data = new PollenForecastDTO(
                isAvailable,
                results,
                isAvailable
                    ? null
                    : "Nhà cung cấp chưa có dữ liệu phấn hoa tại địa điểm hoặc thời điểm này.");

            return new WeatherResponseDTO<PollenForecastDTO>
            {
                Success = true,
                Message = isAvailable
                    ? "Lấy dự báo phấn hoa thành công."
                    : "Không có dữ liệu phấn hoa cho địa điểm này.",
                Data = data,
                StatusCode = 200
            };
        }

        public async Task<WeatherResponseDTO<MarineForecastDTO>>
            GetMarineForecastByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken)
        {
            if (!double.IsFinite(lat) || lat < -90 || lat > 90
                || !double.IsFinite(lon) || lon < -180 || lon > 180)
            {
                throw new ArgumentOutOfRangeException(
                    nameof(lat),
                    "Tọa độ không hợp lệ.");
            }

            var latitude = lat.ToString("R", CultureInfo.InvariantCulture);
            var longitude = lon.ToString("R", CultureInfo.InvariantCulture);
            var url =
                "https://marine-api.open-meteo.com/v1/marine" +
                $"?latitude={latitude}&longitude={longitude}" +
                "&hourly=wave_height,sea_surface_temperature,sea_level_height_msl,wave_period,wave_direction" +
                "&timezone=auto&forecast_days=3";
            using var document = await GetOpenMeteoDataAsync(
                url,
                cancellationToken);

            var root = document.RootElement;
            var hourlyData = root.GetProperty("hourly");
            var times = hourlyData.GetProperty("time");
            var utcOffset = TimeSpan.FromSeconds(
                root.GetProperty("utc_offset_seconds").GetInt32());
            var now = DateTimeOffset.UtcNow;
            var hourlyForecast = new List<MarineHourDTO>();
            var seaLevels = new List<(DateTimeOffset Date, double Value)>();
            var isAvailable = false;

            for (var index = 0; index < times.GetArrayLength(); index++)
            {
                var date = ParseLocalForecastTime(
                    ReadArrayString(times, index),
                    utcOffset);
                var waveHeight = ReadOptionalArrayDouble(
                    hourlyData.GetProperty("wave_height"),
                    index);
                var seaTemperature = ReadOptionalArrayDouble(
                    hourlyData.GetProperty("sea_surface_temperature"),
                    index);
                var seaLevel = ReadOptionalArrayDouble(
                    hourlyData.GetProperty("sea_level_height_msl"),
                    index);
                var wavePeriod = ReadOptionalArrayDouble(
                    hourlyData.GetProperty("wave_period"),
                    index);
                var waveDirection = ReadOptionalArrayInt(
                    hourlyData.GetProperty("wave_direction"),
                    index);

                if (date >= now && date <= now.AddHours(48))
                {
                    if (waveHeight.HasValue || seaTemperature.HasValue
                        || seaLevel.HasValue || wavePeriod.HasValue)
                    {
                        isAvailable = true;
                        if (date <= now.AddHours(24))
                        {
                            hourlyForecast.Add(new MarineHourDTO(
                                date,
                                waveHeight,
                                seaTemperature,
                                seaLevel,
                                wavePeriod,
                                waveDirection));
                        }
                    }

                    if (seaLevel.HasValue)
                    {
                        seaLevels.Add((date, seaLevel.Value));
                    }
                }
            }

            var tideEvents = new List<TideEventDTO>();
            for (var index = 1; index < seaLevels.Count - 1; index++)
            {
                var previous = seaLevels[index - 1];
                var current = seaLevels[index];
                var next = seaLevels[index + 1];

                if (current.Value >= previous.Value && current.Value > next.Value)
                {
                    tideEvents.Add(new TideEventDTO(
                        "High",
                        current.Date,
                        current.Value));
                }
                else if (current.Value <= previous.Value && current.Value < next.Value)
                {
                    tideEvents.Add(new TideEventDTO(
                        "Low",
                        current.Date,
                        current.Value));
                }
            }

            var data = new MarineForecastDTO(
                isAvailable,
                hourlyForecast,
                tideEvents,
                isAvailable
                    ? null
                    : "Nhà cung cấp chưa có dữ liệu biển tại tọa độ này.");

            return new WeatherResponseDTO<MarineForecastDTO>
            {
                Success = true,
                Message = isAvailable
                    ? "Lấy dự báo hàng hải thành công."
                    : "Không có dữ liệu biển cho địa điểm này.",
                Data = data,
                StatusCode = 200
            };
        }

        // Chuyển JSON thời tiết hiện tại thành DTO
        private CurrentWeatherDTO MapCurrentWeather(JsonElement root)
        {
            var main = root.GetProperty("main");
            var wind = root.GetProperty("wind");
            var weather = root.GetProperty("weather")[0];
            var sys = root.GetProperty("sys");
            var coordinates = root.GetProperty("coord");

            var timezone = root.GetProperty("timezone").GetInt32();

            return new CurrentWeatherDTO
            {
                City = root.GetProperty("name").GetString() ?? "",
                Country = sys.GetProperty("country").GetString() ?? "",
                Address = root.GetProperty("name").GetString() ?? "",
                Latitude = coordinates.GetProperty("lat").GetDouble(),
                Longitude = coordinates.GetProperty("lon").GetDouble(),

                Temperature = main.GetProperty("temp").GetDouble(),
                FeelsLike = main.GetProperty("feels_like").GetDouble(),

                Humidity = main.GetProperty("humidity").GetInt32(),
                Pressure = main.GetProperty("pressure").GetInt32(),

                WindSpeed = wind.GetProperty("speed").GetDouble(),
                WindGust = ReadOptionalDouble(wind, "gust"),
                WindDirectionDegrees = ReadOptionalInt(wind, "deg"),
                VisibilityMeters = ReadOptionalInt(root, "visibility"),
                Cloudiness = ReadOptionalInt(root.GetProperty("clouds"), "all"),
                RainLastHour = ReadOptionalDouble(root, "rain", "1h"),
                SnowLastHour = ReadOptionalDouble(root, "snow", "1h"),

                Description = weather.GetProperty("description").GetString() ?? "",
                Icon = weather.GetProperty("icon").GetString() ?? "",
                ObservedAt = DateTimeOffset
                    .FromUnixTimeSeconds(root.GetProperty("dt").GetInt64())
                    .ToOffset(TimeSpan.FromSeconds(timezone)),

                Sunrise = DateTimeOffset
                    .FromUnixTimeSeconds(sys.GetProperty("sunrise").GetInt64())
                    .ToOffset(TimeSpan.FromSeconds(timezone))
                    .DateTime,

                Sunset = DateTimeOffset
                    .FromUnixTimeSeconds(sys.GetProperty("sunset").GetInt64())
                    .ToOffset(TimeSpan.FromSeconds(timezone))
                    .DateTime
            };
        }

        // Lấy dự báo thời tiết 7 ngày
        public async Task<WeatherResponseDTO<List<ForecastWeatherDTO>>>
            GetForecastAsync(string city, CancellationToken cancellationToken)
        {
            var overview = await GetForecastOverviewAsync(city, cancellationToken);
            var dailyForecast = overview.Data?.Daily
                ?? throw new InvalidOperationException(
                    "Dữ liệu dự báo thời tiết không hợp lệ.");

            return new WeatherResponseDTO<List<ForecastWeatherDTO>>
            {
                Success = true,
                Message = "Lấy dự báo thời tiết thành công.",
                Data = dailyForecast.ToList(),
                StatusCode = 200
            };
        }

        public async Task<WeatherResponseDTO<ForecastOverviewDTO>>
            GetForecastOverviewAsync(string city, CancellationToken cancellationToken)
        {
            var geocodingUrl =
                "https://geocoding-api.open-meteo.com/v1/search" +
                $"?name={Uri.EscapeDataString(city)}&count=1&language=vi&format=json";
            using var locationDocument = await GetOpenMeteoDataAsync(
                geocodingUrl,
                cancellationToken);

            if (!locationDocument.RootElement.TryGetProperty(
                    "results",
                    out var locations)
                || locations.ValueKind != JsonValueKind.Array
                || locations.GetArrayLength() == 0)
            {
                throw new KeyNotFoundException("Không tìm thấy thành phố.");
            }

            var location = locations[0];
            return await GetForecastOverviewByCoordinatesAsync(
                location.GetProperty("latitude").GetDouble(),
                location.GetProperty("longitude").GetDouble(),
                cancellationToken);
        }

        public async Task<WeatherResponseDTO<ForecastOverviewDTO>>
            GetForecastOverviewByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken)
        {
            if (!double.IsFinite(lat) || lat < -90 || lat > 90
                || !double.IsFinite(lon) || lon < -180 || lon > 180)
            {
                throw new ArgumentOutOfRangeException(
                    nameof(lat),
                    "Tọa độ không hợp lệ.");
            }

            var latitude = lat.ToString("R", CultureInfo.InvariantCulture);
            var longitude = lon.ToString("R", CultureInfo.InvariantCulture);
            var forecastUrl =
                "https://api.open-meteo.com/v1/forecast" +
                $"?latitude={latitude}&longitude={longitude}" +
                "&current=temperature_2m" +
                "&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,uv_index,precipitation_probability,rain,showers,weather_code,wind_speed_10m,surface_pressure,visibility" +
                "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,rain_sum,showers_sum,wind_speed_10m_max,uv_index_max" +
                "&timezone=auto&forecast_days=7&wind_speed_unit=ms";
            using var forecastDocument = await GetOpenMeteoDataAsync(
                forecastUrl,
                cancellationToken);

            var root = forecastDocument.RootElement;
            var utcOffset = TimeSpan.FromSeconds(
                root.GetProperty("utc_offset_seconds").GetInt32());
            var hourlyData = root.GetProperty("hourly");
            var hourlyTimes = hourlyData.GetProperty("time");
            var currentTime = root.GetProperty("current")
                .GetProperty("time")
                .GetString() ?? string.Empty;
            var firstForecastHour = 0;

            while (firstForecastHour < hourlyTimes.GetArrayLength()
                   && string.CompareOrdinal(
                       ReadArrayString(hourlyTimes, firstForecastHour),
                       currentTime) < 0)
            {
                firstForecastHour++;
            }

            var hourly = new List<HourlyWeatherDTO>();
            var hourlyLimit = Math.Min(
                hourlyTimes.GetArrayLength(),
                firstForecastHour + 24);
            for (var index = firstForecastHour; index < hourlyLimit; index += 3)
            {
                var localTime = ReadArrayString(hourlyTimes, index);
                var localDate = DateTime.ParseExact(
                    localTime,
                    "yyyy-MM-dd'T'HH:mm",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None);
                var weatherCode = ReadArrayInt(
                    hourlyData.GetProperty("weather_code"),
                    index);
                var (description, icon) = MapWeatherCode(weatherCode);

                hourly.Add(new HourlyWeatherDTO(
                    new DateTimeOffset(localDate, utcOffset),
                    localDate.ToString("HH:mm", CultureInfo.InvariantCulture),
                    ReadArrayDouble(hourlyData.GetProperty("temperature_2m"), index),
                    ReadArrayInt(hourlyData.GetProperty("relative_humidity_2m"), index),
                    ReadArrayDouble(hourlyData.GetProperty("wind_speed_10m"), index),
                    ReadArrayDouble(hourlyData.GetProperty("surface_pressure"), index),
                    (int)Math.Round(ReadArrayDouble(
                        hourlyData.GetProperty("visibility"),
                        index)),
                    ReadArrayInt(
                        hourlyData.GetProperty("precipitation_probability"),
                        index),
                    ReadArrayDouble(hourlyData.GetProperty("rain"), index)
                        + ReadArrayDouble(hourlyData.GetProperty("showers"), index),
                    ReadArrayDouble(
                        hourlyData.GetProperty("dew_point_2m"),
                        index),
                    ReadArrayDouble(hourlyData.GetProperty("uv_index"), index),
                    weatherCode,
                    description,
                    icon));
            }

            var dailyData = root.GetProperty("daily");
            var dailyTimes = dailyData.GetProperty("time");
            var dailyForecast = new List<ForecastWeatherDTO>(
                dailyTimes.GetArrayLength());

            for (var dayIndex = 0;
                 dayIndex < dailyTimes.GetArrayLength();
                 dayIndex++)
            {
                var date = ReadArrayString(dailyTimes, dayIndex);
                var dateValue = DateTime.ParseExact(
                    date,
                    "yyyy-MM-dd",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None);
                var minTemperature = ReadArrayDouble(
                    dailyData.GetProperty("temperature_2m_min"),
                    dayIndex);
                var maxTemperature = ReadArrayDouble(
                    dailyData.GetProperty("temperature_2m_max"),
                    dayIndex);
                var humidityValues = new List<int>();
                var temperatureValues = new List<double>();

                for (var hourIndex = 0;
                     hourIndex < hourlyTimes.GetArrayLength();
                     hourIndex++)
                {
                    if (ReadArrayString(hourlyTimes, hourIndex)
                        .StartsWith(date, StringComparison.Ordinal))
                    {
                        humidityValues.Add(ReadArrayInt(
                            hourlyData.GetProperty("relative_humidity_2m"),
                            hourIndex));
                        temperatureValues.Add(ReadArrayDouble(
                            hourlyData.GetProperty("temperature_2m"),
                            hourIndex));
                    }
                }

                var weatherCode = ReadArrayInt(
                    dailyData.GetProperty("weather_code"),
                    dayIndex);
                var (description, icon) = MapWeatherCode(weatherCode);

                dailyForecast.Add(new ForecastWeatherDTO
                {
                    Date = dateValue,
                    Temperature = temperatureValues.Count == 0
                        ? (minTemperature + maxTemperature) / 2
                        : temperatureValues.Average(),
                    MinTemperature = minTemperature,
                    MaxTemperature = maxTemperature,
                    Humidity = humidityValues.Count == 0
                        ? 0
                        : (int)Math.Round(humidityValues.Average()),
                    PrecipitationProbability = ReadArrayInt(
                        dailyData.GetProperty("precipitation_probability_max"),
                        dayIndex),
                    RainAmount =
                        ReadArrayDouble(dailyData.GetProperty("rain_sum"), dayIndex)
                        + ReadArrayDouble(
                            dailyData.GetProperty("showers_sum"),
                            dayIndex),
                    WindSpeed = ReadArrayDouble(
                        dailyData.GetProperty("wind_speed_10m_max"),
                        dayIndex),
                    UvIndexMax = ReadArrayDouble(
                        dailyData.GetProperty("uv_index_max"),
                        dayIndex),
                    WeatherCode = weatherCode,
                    Description = description,
                    Icon = icon
                });
            }

            var data = new ForecastOverviewDTO(hourly, dailyForecast);

            return new WeatherResponseDTO<ForecastOverviewDTO>
            {
                Success = true,
                Message = "Lấy tổng quan dự báo thời tiết thành công.",
                Data = data,
                StatusCode = 200
            };
        }

        private async Task<JsonDocument> GetOpenMeteoDataAsync(
            string url,
            CancellationToken cancellationToken)
        {
            using var response = await _httpClient.GetAsync(url, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    $"Open-Meteo trả về lỗi HTTP {(int)response.StatusCode}.",
                    null,
                    response.StatusCode);
            }

            var json = await response.Content.ReadAsStringAsync(cancellationToken);
            return JsonDocument.Parse(json);
        }

        private static string ReadArrayString(JsonElement array, int index)
        {
            return array[index].GetString() ?? string.Empty;
        }

        private static DateTimeOffset ParseLocalForecastTime(
            string value,
            TimeSpan utcOffset)
        {
            var localDate = DateTime.ParseExact(
                value,
                "yyyy-MM-dd'T'HH:mm",
                CultureInfo.InvariantCulture,
                DateTimeStyles.None);
            return new DateTimeOffset(localDate, utcOffset);
        }

        private static double? ReadOptionalArrayDouble(
            JsonElement array,
            int index)
        {
            var value = array[index];
            return value.ValueKind == JsonValueKind.Number
                ? value.GetDouble()
                : null;
        }

        private static int? ReadOptionalArrayInt(JsonElement array, int index)
        {
            var value = array[index];
            return value.ValueKind == JsonValueKind.Number
                ? (int)Math.Round(value.GetDouble())
                : null;
        }

        private static int ReadArrayInt(JsonElement array, int index)
        {
            var value = array[index];
            return value.ValueKind == JsonValueKind.Number
                ? value.GetInt32()
                : 0;
        }

        private static double ReadArrayDouble(JsonElement array, int index)
        {
            var value = array[index];
            return value.ValueKind == JsonValueKind.Number
                ? value.GetDouble()
                : 0;
        }

        private static (string Description, string Icon) MapWeatherCode(int code)
        {
            return code switch
            {
                0 => ("trời quang", "01d"),
                1 => ("ít mây", "02d"),
                2 => ("mây rải rác", "03d"),
                3 => ("nhiều mây", "04d"),
                45 or 48 => ("sương mù", "50d"),
                51 or 53 or 55 or 56 or 57 => ("mưa phùn", "09d"),
                61 or 63 or 65 => ("mưa", "10d"),
                66 or 67 => ("mưa đóng băng", "13d"),
                71 or 73 or 75 or 77 => ("tuyết", "13d"),
                80 or 81 or 82 => ("mưa rào", "09d"),
                85 or 86 => ("mưa tuyết", "13d"),
                95 or 96 or 99 => ("dông", "11d"),
                _ => ("không rõ", "01d")
            };
        }

        private static double? ReadOptionalDouble(
            JsonElement parent,
            string propertyName,
            string? nestedPropertyName = null)
        {
            if (!parent.TryGetProperty(propertyName, out var value))
            {
                return null;
            }

            if (nestedPropertyName is not null)
            {
                if (value.ValueKind != JsonValueKind.Object)
                {
                    return null;
                }

                if (!value.TryGetProperty(nestedPropertyName, out value))
                {
                    return null;
                }
            }

            return value.ValueKind == JsonValueKind.Number
                ? value.GetDouble()
                : null;
        }

        private static int? ReadOptionalInt(JsonElement parent, string propertyName)
        {
            return parent.TryGetProperty(propertyName, out var value)
                   && value.ValueKind == JsonValueKind.Number
                ? value.GetInt32()
                : null;
        }
    }
}

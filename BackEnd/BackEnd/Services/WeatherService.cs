using BackEnd.DTOs;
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
            string endpoint)
        {
            var apiKey = GetApiKey();

            var url = $"{endpoint}&appid={Uri.EscapeDataString(apiKey)}";

            var response = await _httpClient.GetAsync(url);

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

            var json = await response.Content.ReadAsStringAsync();

            return JsonDocument.Parse(json);
        }

        // Lấy thời tiết theo tên thành phố
        public async Task<WeatherResponseDTO<CurrentWeatherDTO>>
            GetCurrentWeatherByCityAsync(string city)
        {
            var url =
                $"weather?q={Uri.EscapeDataString(city)}&units=metric&lang=vi";

            using var document = await GetWeatherDataAsync(url);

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
            GetCurrentWeatherByCoordinatesAsync(double lat, double lon)
        {
            var url =
                $"weather?lat={lat}&lon={lon}&units=metric&lang=vi";

            using var document = await GetWeatherDataAsync(url);

            var data = MapCurrentWeather(document.RootElement);

            return new WeatherResponseDTO<CurrentWeatherDTO>
            {
                Success = true,
                Message = "Lấy dữ liệu thời tiết theo vị trí thành công.",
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

            var timezone = root.GetProperty("timezone").GetInt32();

            return new CurrentWeatherDTO
            {
                City = root.GetProperty("name").GetString() ?? "",
                Country = sys.GetProperty("country").GetString() ?? "",

                Temperature = main.GetProperty("temp").GetDouble(),
                FeelsLike = main.GetProperty("feels_like").GetDouble(),

                Humidity = main.GetProperty("humidity").GetInt32(),
                Pressure = main.GetProperty("pressure").GetInt32(),

                WindSpeed = wind.GetProperty("speed").GetDouble(),

                Description = weather.GetProperty("description").GetString() ?? "",
                Icon = weather.GetProperty("icon").GetString() ?? "",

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

        // Lấy dự báo thời tiết 5 ngày
        public async Task<WeatherResponseDTO<List<ForecastWeatherDTO>>>
            GetForecastAsync(string city)
        {
            var url =
                $"forecast?q={Uri.EscapeDataString(city)}&units=metric&lang=vi";

            using var document = await GetWeatherDataAsync(url);

            var root = document.RootElement;
            var timezone = root.GetProperty("city")
                               .GetProperty("timezone").GetInt32();

            var forecastItems = root.GetProperty("list")
                .EnumerateArray()
                .ToList();

            // Gom các bản ghi dự báo 3 giờ thành từng ngày
            var groupedForecast = forecastItems
                .GroupBy(item =>
                {
                    var timestamp = item.GetProperty("dt").GetInt64();

                    return DateTimeOffset
                        .FromUnixTimeSeconds(timestamp)
                        .AddSeconds(timezone)
                        .Date;
                })
                .OrderBy(group => group.Key)
                .Take(5);

            var result = new List<ForecastWeatherDTO>();

            foreach (var group in groupedForecast)
            {
                // Chọn bản ghi gần 12 giờ trưa nhất
                var middayItem = group
                    .OrderBy(item =>
                    {
                        var timestamp = item.GetProperty("dt").GetInt64();

                        var localTime = DateTimeOffset
                            .FromUnixTimeSeconds(timestamp)
                            .AddSeconds(timezone);

                        return Math.Abs(
                            (localTime.TimeOfDay - TimeSpan.FromHours(12))
                            .TotalMinutes);
                    })
                    .First();

                var temperatures = group
                    .Select(item => item.GetProperty("main")
                                        .GetProperty("temp").GetDouble())
                    .ToList();

                var humidityAverage = group
                    .Average(item => item.GetProperty("main")
                                         .GetProperty("humidity").GetInt32());

                var main = middayItem.GetProperty("main");
                var weather = middayItem.GetProperty("weather")[0];

                result.Add(new ForecastWeatherDTO
                {
                    Date = group.Key,
                    Temperature = main.GetProperty("temp").GetDouble(),
                    MinTemperature = temperatures.Min(),
                    MaxTemperature = temperatures.Max(),
                    Humidity = (int)Math.Round(humidityAverage),
                    Description = weather.GetProperty("description").GetString() ?? "",
                    Icon = weather.GetProperty("icon").GetString() ?? ""
                });
            }

            return new WeatherResponseDTO<List<ForecastWeatherDTO>>
            {
                Success = true,
                Message = "Lấy dự báo thời tiết thành công.",
                Data = result,
                StatusCode = 200
            };
        }
    }
}

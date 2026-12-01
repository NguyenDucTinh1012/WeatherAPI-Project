using BackEnd.DTOs;

namespace BackEnd.Services
{
    public interface IWeatherService
    {
        // Lấy thời tiết hiện tại theo tên thành phố
        Task<WeatherResponseDTO<CurrentWeatherDTO>>
            GetCurrentWeatherByCityAsync(string city);

        // Lấy thời tiết hiện tại theo tọa độ GPS
        Task<WeatherResponseDTO<CurrentWeatherDTO>>
            GetCurrentWeatherByCoordinatesAsync(double lat, double lon);

        // Lấy dự báo thời tiết 5 ngày
        Task<WeatherResponseDTO<List<ForecastWeatherDTO>>>
            GetForecastAsync(string city);
    }
}

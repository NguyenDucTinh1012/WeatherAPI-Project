using BackEnd.DTOs;

namespace BackEnd.Services
{
    public interface IWeatherService
    {
        // Lấy thời tiết hiện tại theo tên thành phố
        Task<WeatherResponseDTO<CurrentWeatherDTO>>
            GetCurrentWeatherByCityAsync(
                string city,
                CancellationToken cancellationToken);

        // Lấy thời tiết hiện tại theo tọa độ GPS
        Task<WeatherResponseDTO<CurrentWeatherDTO>>
            GetCurrentWeatherByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken);

        Task<WeatherResponseDTO<AirQualityDTO>>
            GetAirQualityByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken);

        Task<WeatherResponseDTO<PollenForecastDTO>>
            GetPollenForecastByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken);

        Task<WeatherResponseDTO<MarineForecastDTO>>
            GetMarineForecastByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken);

        // Lấy dự báo thời tiết 7 ngày
        Task<WeatherResponseDTO<List<ForecastWeatherDTO>>>
            GetForecastAsync(string city, CancellationToken cancellationToken);

        Task<WeatherResponseDTO<ForecastOverviewDTO>>
            GetForecastOverviewAsync(string city, CancellationToken cancellationToken);

        Task<WeatherResponseDTO<ForecastOverviewDTO>>
            GetForecastOverviewByCoordinatesAsync(
                double lat,
                double lon,
                CancellationToken cancellationToken);
    }
}

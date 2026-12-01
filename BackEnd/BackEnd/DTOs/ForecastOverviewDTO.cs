namespace BackEnd.DTOs;

/// <summary>Near-term and seven-day forecasts for a city.</summary>
public sealed record ForecastOverviewDTO(
    IReadOnlyList<HourlyWeatherDTO> Hourly,
    IReadOnlyList<ForecastWeatherDTO> Daily);

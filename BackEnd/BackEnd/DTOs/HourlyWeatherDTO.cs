namespace BackEnd.DTOs;

/// <summary>Weather conditions for a three-hour forecast interval.</summary>
public sealed record HourlyWeatherDTO(
    DateTimeOffset Date,
    string LocalTime,
    double Temperature,
    int Humidity,
    double WindSpeed,
    double SurfacePressureHpa,
    int VisibilityMeters,
    int PrecipitationProbability,
    double RainAmount,
    double DewPoint,
    double UvIndex,
    int WeatherCode,
    string Description,
    string Icon);

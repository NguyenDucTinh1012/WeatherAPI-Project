namespace BackEnd.DTOs;

/// <summary>Air quality index and pollutant concentrations for a location.</summary>
/// <param name="Aqi">OpenWeather air quality index from 1 (good) to 5 (very poor).</param>
/// <param name="ObservedAt">Time when the air quality reading was recorded.</param>
/// <param name="Co">Carbon monoxide concentration in micrograms per cubic meter.</param>
/// <param name="No">Nitrogen monoxide concentration in micrograms per cubic meter.</param>
/// <param name="No2">Nitrogen dioxide concentration in micrograms per cubic meter.</param>
/// <param name="O3">Ozone concentration in micrograms per cubic meter.</param>
/// <param name="So2">Sulphur dioxide concentration in micrograms per cubic meter.</param>
/// <param name="Pm2_5">PM2.5 concentration in micrograms per cubic meter.</param>
/// <param name="Pm10">PM10 concentration in micrograms per cubic meter.</param>
/// <param name="Nh3">Ammonia concentration in micrograms per cubic meter.</param>
public sealed record AirQualityDTO(
    int Aqi,
    DateTimeOffset ObservedAt,
    double Co,
    double No,
    double No2,
    double O3,
    double So2,
    double Pm2_5,
    double Pm10,
    double Nh3);

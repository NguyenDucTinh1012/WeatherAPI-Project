namespace BackEnd.DTOs;

/// <summary>Near-term marine conditions and model-derived tide events.</summary>
public sealed record MarineForecastDTO(
    bool IsAvailable,
    IReadOnlyList<MarineHourDTO> Hourly,
    IReadOnlyList<TideEventDTO> TideEvents,
    string? Message);

/// <summary>Marine forecast values for one local hour.</summary>
public sealed record MarineHourDTO(
    DateTimeOffset Date,
    double? WaveHeightMeters,
    double? SeaSurfaceTemperatureCelsius,
    double? SeaLevelHeightMslMeters,
    double? WavePeriodSeconds,
    int? WaveDirectionDegrees);

/// <summary>A predicted high or low sea-level event derived from hourly model values.</summary>
/// <param name="Type">Either High or Low.</param>
/// <param name="Date">Local time of the predicted event.</param>
/// <param name="HeightMeters">Sea level relative to global mean sea level.</param>
public sealed record TideEventDTO(
    string Type,
    DateTimeOffset Date,
    double HeightMeters);

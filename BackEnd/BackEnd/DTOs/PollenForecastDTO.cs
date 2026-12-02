namespace BackEnd.DTOs;

/// <summary>Availability and peak pollen concentrations forecast for a location.</summary>
public sealed record PollenForecastDTO(
    bool IsAvailable,
    IReadOnlyList<PollenTypeForecastDTO> Types,
    string? Message);

/// <summary>Peak forecast concentration for one airborne pollen type.</summary>
/// <param name="Name">Localized name of the pollen type.</param>
/// <param name="PeakConcentration">Peak concentration over the next 24 hours in grains per cubic meter.</param>
/// <param name="PeakAt">Local time when the peak is forecast.</param>
public sealed record PollenTypeForecastDTO(
    string Name,
    double PeakConcentration,
    DateTimeOffset PeakAt);

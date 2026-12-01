namespace BackEnd.DTOs;

/// <summary>Represents a location returned by an external geocoding service.</summary>
public sealed record LocationSearchResultDTO(
    string Name,
    string DisplayName,
    string Country,
    double Latitude,
    double Longitude,
    string Source);

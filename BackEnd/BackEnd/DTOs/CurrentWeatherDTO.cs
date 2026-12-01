namespace BackEnd.DTOs
{
    public class CurrentWeatherDTO
    {
        public string City { get; set; } = string.Empty;

        public string Country { get; set; } = string.Empty;

        public string Address { get; set; } = string.Empty;

        public double Latitude { get; set; }

        public double Longitude { get; set; }

        public double Temperature { get; set; }

        public double FeelsLike { get; set; }

        public int Humidity { get; set; }

        public int Pressure { get; set; }

        public double WindSpeed { get; set; }

        public double? WindGust { get; set; }

        public int? WindDirectionDegrees { get; set; }

        public int? VisibilityMeters { get; set; }

        public int? Cloudiness { get; set; }

        public double? RainLastHour { get; set; }

        public double? SnowLastHour { get; set; }

        public string Description { get; set; } = string.Empty;

        public string Icon { get; set; } = string.Empty;

        public DateTime Sunrise { get; set; }

        public DateTime Sunset { get; set; }

        public DateTimeOffset ObservedAt { get; set; }
    }
}

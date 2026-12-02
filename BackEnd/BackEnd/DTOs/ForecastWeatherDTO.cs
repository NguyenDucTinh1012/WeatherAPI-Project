namespace BackEnd.DTOs
{
    public class ForecastWeatherDTO
    {
        public DateTime Date { get; set; }

        public double Temperature { get; set; }

        public double MinTemperature { get; set; }

        public double MaxTemperature { get; set; }

        public int Humidity { get; set; }

        public int PrecipitationProbability { get; set; }

        public double RainAmount { get; set; }

        public double WindSpeed { get; set; }

        public double UvIndexMax { get; set; }

        public int WeatherCode { get; set; }

        public string Description { get; set; } = string.Empty;

        public string Icon { get; set; } = string.Empty;
    }
}

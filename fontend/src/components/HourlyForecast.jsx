import { CloudRain, Droplets, Sun, Wind } from "lucide-react";
import { formatTemperature, getWeatherIcon } from "../utils/weatherUtils";
import useTemperatureUnit from "../hooks/useTemperatureUnit";

function HourlyForecast({ forecasts }) {
  const { unit } = useTemperatureUnit();

  if (!forecasts?.length) {
    return null;
  }

  return (
    <section className="hourly-forecast-section">
      <div className="hourly-forecast-heading">
        <div>
          <p className="weather-page-eyebrow">Dự báo ngắn hạn</p>
          <h2>Thời tiết mỗi 3 giờ</h2>
        </div>
        <span>24 giờ tới</span>
      </div>
      <div className="hourly-forecast-list">
        {forecasts.map((forecast) => (
          <article
            className="hourly-forecast-card"
            key={forecast.date}
          >
            <h3>{forecast.localTime}</h3>
            <img
              src={getWeatherIcon(forecast.icon)}
              alt={forecast.description}
              loading="lazy"
            />
            <strong>{formatTemperature(forecast.temperature, unit)}</strong>
            <p className="hourly-forecast-description">
              {forecast.description}
            </p>
            <div className="hourly-forecast-metric">
              <CloudRain size={15} />
              <span>{forecast.precipitationProbability}% mưa</span>
            </div>
            <div className="hourly-forecast-metric">
              <Droplets size={15} />
              <span>{forecast.humidity}% ẩm</span>
            </div>
            <div className="hourly-forecast-metric">
              <Wind size={15} />
              <span>{Number(forecast.windSpeed).toFixed(1)} m/s</span>
            </div>
            {Number.isFinite(forecast.uvIndex) && (
              <div className="hourly-forecast-metric">
                <Sun size={15} />
                <span>UV {forecast.uvIndex.toFixed(1)}</span>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export default HourlyForecast;

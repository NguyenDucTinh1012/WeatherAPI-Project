import {
  CloudRain,
  CloudSun,
  Droplets,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react";
import {
  formatDate,
  formatTemperature,
  getWeatherIcon,
} from "../utils/weatherUtils";
import useTemperatureUnit from "../hooks/useTemperatureUnit";

function ForecastDayDetails({ forecast }) {
  const { unit } = useTemperatureUnit();

  return (
    <section className="forecast-day-detail" aria-live="polite">
      <div className="forecast-day-detail-heading">
        <img
          src={getWeatherIcon(forecast.icon)}
          alt=""
          aria-hidden="true"
        />
        <div>
          <p className="weather-page-eyebrow">Chi tiết dự báo trong ngày</p>
          <h3>{formatDate(forecast.date)}</h3>
          <p className="forecast-day-description">{forecast.description}</p>
        </div>
      </div>
      <div className="forecast-day-detail-stats">
        <div>
          <Thermometer size={18} />
          <span>Nhiệt độ trung bình</span>
          <strong>{formatTemperature(forecast.temperature, unit)}</strong>
        </div>
        <div>
          <Thermometer size={18} />
          <span>Cao nhất / thấp nhất</span>
          <strong>
            {formatTemperature(forecast.maxTemperature, unit)} /{" "}
            {formatTemperature(forecast.minTemperature, unit)}
          </strong>
        </div>
        <div>
          <Droplets size={18} />
          <span>Độ ẩm</span>
          <strong>{forecast.humidity}%</strong>
        </div>
        <div>
          <CloudSun size={18} />
          <span>Tình trạng</span>
          <strong className="forecast-day-condition">
            {forecast.description}
          </strong>
        </div>
        <div>
          <CloudRain size={18} />
          <span>Khả năng có mưa</span>
          <strong>{forecast.precipitationProbability ?? 0}%</strong>
        </div>
        <div>
          <Droplets size={18} />
          <span>Lượng mưa dự kiến</span>
          <strong>{Number(forecast.rainAmount ?? 0).toFixed(1)} mm</strong>
        </div>
        <div>
          <Wind size={18} />
          <span>Gió mạnh nhất trong ngày</span>
          <strong>{Number(forecast.windSpeed ?? 0).toFixed(1)} m/s</strong>
        </div>
        <div>
          <Sun size={18} />
          <span>UV cao nhất trong ngày</span>
          <strong>{Number(forecast.uvIndexMax ?? 0).toFixed(1)}</strong>
        </div>
      </div>
    </section>
  );
}

export default ForecastDayDetails;

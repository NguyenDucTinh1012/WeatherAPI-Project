import { AlertTriangle, CloudLightning, CloudRain } from "lucide-react";
import WeatherOfficialLinks from "./WeatherOfficialLinks";

const THUNDERSTORM_CODES = new Set([95, 96, 99]);
const HEAVY_RAIN_MM_PER_HOUR = 7.5;
const HEAVY_RAIN_PROBABILITY = 60;
const LOCAL_FLOOD_RISK_MM_PER_DAY = 50;
const LOCAL_FLOOD_RISK_PROBABILITY = 70;

function formatForecastTime(value) {
  if (!value) {
    return "";
  }

  return new Date(value).toLocaleString("vi-VN", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function WeatherAlerts({ hourlyForecast = [], dailyForecast = [] }) {
  const alerts = [];
  const thunderstorm = hourlyForecast.find((forecast) =>
    THUNDERSTORM_CODES.has(forecast.weatherCode),
  );
  const heavyRain = hourlyForecast.find((forecast) =>
    forecast.rainAmount >= HEAVY_RAIN_MM_PER_HOUR
    && forecast.precipitationProbability >= HEAVY_RAIN_PROBABILITY,
  );
  const localFloodRisk = dailyForecast.find((forecast) =>
    forecast.rainAmount >= LOCAL_FLOOD_RISK_MM_PER_DAY
    && forecast.precipitationProbability >= LOCAL_FLOOD_RISK_PROBABILITY,
  );

  if (heavyRain) {
    alerts.push({
      key: "heavy-rain",
      title: "Dự báo mưa lớn",
      detail: `Có thể mưa khoảng ${heavyRain.rainAmount.toFixed(1)} mm/giờ`
        + ` (${heavyRain.precipitationProbability}% khả năng)`
        + (formatForecastTime(heavyRain.date)
          ? ` vào ${formatForecastTime(heavyRain.date)}.`
          : "."),
      icon: CloudRain,
      severity: "warning",
    });
  }

  if (thunderstorm) {
    alerts.push({
      key: "thunderstorm",
      title: "Dự báo có dông",
      detail: `Có khả năng xuất hiện dông`
        + (formatForecastTime(thunderstorm.date)
          ? ` vào ${formatForecastTime(thunderstorm.date)}.`
          : "."),
      icon: CloudLightning,
      severity: "danger",
    });
  }

  if (localFloodRisk) {
    alerts.push({
      key: "local-flood-risk",
      title: "Nguy cơ ngập cục bộ (ước tính)",
      detail: `Dự báo lượng mưa ngày này là ${localFloodRisk.rainAmount.toFixed(1)} mm.`
        + " Nguy cơ thực tế còn phụ thuộc địa hình và hệ thống thoát nước.",
      icon: AlertTriangle,
      severity: "danger",
    });
  }

  return (
    <section className="weather-alerts" aria-label="Cảnh báo thời tiết">
      <div className="weather-alerts-heading">
        <AlertTriangle size={20} aria-hidden="true" />
        <h2>{alerts.length > 0 ? "Cảnh báo theo dự báo" : "Cảnh báo thời tiết"}</h2>
      </div>
      {alerts.length > 0 ? (
        <div className="weather-alerts-list">
          {alerts.map((alert) => {
            const Icon = alert.icon;

            return (
              <article
                className={`weather-alert weather-alert-${alert.severity}`}
                key={alert.key}
                role="alert"
              >
                <Icon size={20} aria-hidden="true" />
                <div>
                  <h3>{alert.title}</h3>
                  <p>{alert.detail}</p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="weather-alerts-empty">
          Không phát hiện ngưỡng cảnh báo trong dữ liệu dự báo hiện có.
        </p>
      )}
      {localFloodRisk && (
        <p className="weather-alerts-disclaimer">
          Đây là ước tính từ dự báo mưa, không thay thế cảnh báo chính thức của
          cơ quan khí tượng hoặc chính quyền địa phương.
        </p>
      )}
      <WeatherOfficialLinks />
    </section>
  );
}

export default WeatherAlerts;

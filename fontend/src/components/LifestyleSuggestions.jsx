import { Car, Footprints, Shirt, Sparkles } from "lucide-react";

function getAdvice(status, detail) {
  return { status, detail };
}

function LifestyleSuggestions({
  weather,
  hourlyForecast = [],
  dailyForecast = [],
  airQuality,
}) {
  if (!weather || hourlyForecast.length === 0) {
    return null;
  }

  const next24Hours = hourlyForecast.slice(0, 8);
  const next48Hours = dailyForecast.slice(0, 2);
  const maxRainChance = Math.max(
    ...next24Hours.map((hour) => hour.precipitationProbability ?? 0),
  );
  const hasRainSoon = next24Hours.some(
    (hour) => (hour.rainAmount ?? 0) >= 0.2,
  );
  const humidSoon = next24Hours.some((hour) => (hour.humidity ?? 0) >= 85);
  const runningHour = next24Hours.find((hour) =>
    hour.temperature >= 12
    && hour.temperature <= 29
    && hour.windSpeed < 8
    && hour.uvIndex < 7
    && hour.precipitationProbability < 30
    && ![45, 48, 95, 96, 99].includes(hour.weatherCode),
  );
  const poorAirQuality = airQuality?.aqi >= 4;
  const foggy = (weather.visibilityMeters ?? weather.visibility) != null
      && (weather.visibilityMeters ?? weather.visibility) < 2000
    || next24Hours.some((hour) => hour.visibilityMeters < 2000);
  const weatherDescription = String(weather.description || "").toLocaleLowerCase();
  const fogCode = [45, 48].includes(weather.weatherCode)
    || weatherDescription.includes("sương mù")
    || weatherDescription.includes("fog");
  const highRainRisk = maxRainChance >= 60 || hasRainSoon;
  const laundry = highRainRisk || humidSoon
    ? getAdvice("caution", "Nên chờ lúc ít mưa và độ ẩm thấp hơn.")
    : getAdvice("good", "Thời tiết 24 giờ tới khá thuận lợi để phơi đồ.");
  const exercise = poorAirQuality
    ? getAdvice("caution", "Chất lượng không khí không thuận lợi; cân nhắc tập trong nhà.")
    : runningHour
      ? getAdvice(
        "good",
        `Khung giờ phù hợp: ${new Date(runningHour.date).toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        })}.`,
      )
      : getAdvice("caution", "Chưa tìm thấy khung giờ có điều kiện thuận lợi trong 24 giờ tới.");
  const driving = foggy || fogCode
    ? getAdvice("caution", "Tầm nhìn đang hạn chế; đi chậm và tăng khoảng cách an toàn.")
    : maxRainChance >= 60
      ? getAdvice("caution", "Có khả năng mưa; kiểm tra điều kiện đường trước khi đi.")
      : getAdvice("good", "Chưa thấy dấu hiệu mưa lớn hoặc sương mù trong dự báo hiện tại.");
  const carWashRain = next48Hours.some(
    (day) => day.precipitationProbability >= 40 || day.rainAmount >= 1,
  );
  const carWash = carWashRain
    ? getAdvice("caution", "Dự báo có mưa trong 48 giờ tới; cân nhắc hoãn rửa xe.")
    : getAdvice("good", "Dự báo 48 giờ tới ít mưa, tương đối phù hợp để rửa xe.");
  const suggestions = [
    { title: "Giặt giũ", icon: Shirt, ...laundry },
    { title: "Chạy bộ", icon: Footprints, ...exercise },
    { title: "Lái xe", icon: Car, ...driving },
    { title: "Rửa xe", icon: Sparkles, ...carWash },
  ];

  return (
    <section className="lifestyle-suggestions" aria-label="Gợi ý hoạt động">
      <div className="weather-section-heading">
        <div>
          <p className="weather-page-eyebrow">Lên kế hoạch trong ngày</p>
          <h2>Gợi ý hoạt động</h2>
        </div>
      </div>
      <div className="lifestyle-suggestion-grid">
        {suggestions.map((suggestion) => {
          const Icon = suggestion.icon;
          return (
            <article
              className={`lifestyle-suggestion lifestyle-${suggestion.status}`}
              key={suggestion.title}
            >
              <Icon size={20} aria-hidden="true" />
              <div>
                <h3>{suggestion.title}</h3>
                <p>{suggestion.detail}</p>
              </div>
            </article>
          );
        })}
      </div>
      <p className="environment-disclaimer">
        Gợi ý tự động dựa trên dự báo thời tiết, không thay thế cảnh báo giao
        thông, khuyến cáo y tế hoặc đánh giá thực tế tại địa phương.
      </p>
    </section>
  );
}

export default LifestyleSuggestions;

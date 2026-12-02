
import {
    Droplets,
    Wind,
    Gauge,
    Eye,
    Cloud,
    CloudRain,
    Compass,
    Sunrise,
    Sunset,
    Thermometer,
    Sun
} from "lucide-react";
import { formatTime } from "../utils/weatherUtils";
import { formatTemperature } from "../utils/weatherUtils";
import useTemperatureUnit from "../hooks/useTemperatureUnit";

function WeatherDetails({ weather, pressureTrendHpa }) {
    const { unit } = useTemperatureUnit();

    if (!weather) {
        return null;
    }

    const windDirection = weather.windDirectionDegrees;
    const compassDirections = [
        "Bắc", "Đông Bắc", "Đông", "Đông Nam",
        "Nam", "Tây Nam", "Tây", "Tây Bắc",
    ];
    const humidityRatio = Math.min(100, Math.max(1, weather.humidity)) / 100;
    const magnusValue = Math.log(humidityRatio)
        + (17.62 * weather.temperature) / (243.12 + weather.temperature);
    const estimatedDewPoint = (243.12 * magnusValue) / (17.62 - magnusValue);
    const dewPoint = weather.dewPoint ?? estimatedDewPoint;
    const uvLevel = (value) => {
        if (value < 3) return "Thấp";
        if (value < 6) return "Trung bình";
        if (value < 8) return "Cao";
        if (value < 11) return "Rất cao";
        return "Cực cao";
    };
    const details = [
        {
            label: "Cảm giác như",
            value: formatTemperature(weather.feelsLike, unit),
            icon: Thermometer
        },
        {
            label: "Độ ẩm",
            value: `${weather.humidity}%`,
            icon: Droplets
        },
        {
            label: weather.dewPoint != null
                ? "Điểm sương"
                : "Điểm sương (ước tính)",
            value: formatTemperature(dewPoint, unit),
            icon: Droplets
        },
        ...(weather.uvIndex != null
            ? [{
                label: "Chỉ số UV",
                value: `${weather.uvIndex.toFixed(1)} · ${uvLevel(weather.uvIndex)}`,
                icon: Sun
            }]
            : []),
        {
            label: "Tốc độ gió",
            value: `${weather.windSpeed} m/s`,
            icon: Wind
        },
        ...(weather.windGust != null
            ? [{
                label: "Gió giật",
                value: `${weather.windGust} m/s`,
                icon: Wind
            }]
            : []),
        ...(windDirection != null
            ? [{
                label: "Hướng gió",
                value: `${compassDirections[Math.round(windDirection / 45) % 8]} (${windDirection}°)`,
                icon: Compass
            }]
            : []),
        ...(weather.visibilityMeters != null
            ? [{
                label: "Tầm nhìn xa",
                value: `${(weather.visibilityMeters / 1000).toFixed(1)} km`,
                icon: Eye
            }]
            : []),
        ...(weather.cloudiness != null
            ? [{
                label: "Mây che phủ",
                value: `${weather.cloudiness}%`,
                icon: Cloud
            }]
            : []),
        ...(weather.rainLastHour > 0
            ? [{
                label: "Mưa trong giờ qua",
                value: `${weather.rainLastHour} mm`,
                icon: CloudRain
            }]
            : []),
        ...(weather.snowLastHour > 0
            ? [{
                label: "Tuyết trong giờ qua",
                value: `${weather.snowLastHour} mm`,
                icon: CloudRain
            }]
            : []),
        {
            label: pressureTrendHpa == null
                ? "Áp suất"
                : "Áp suất (xu hướng 3 giờ)",
            value: `${weather.pressure} hPa`
                + (pressureTrendHpa == null
                    ? ""
                    : ` · ${pressureTrendHpa >= 0 ? "+" : ""}${pressureTrendHpa.toFixed(1)} hPa`),
            icon: Gauge
        },
        {
            label: "Bình minh",
            value: formatTime(weather.sunrise),
            icon: Sunrise
        },
        {
            label: "Hoàng hôn",
            value: formatTime(weather.sunset),
            icon: Sunset
        }
    ];

    return (
        <section className="weather-details">
            <h2>Chi tiết thời tiết</h2>
            {weather.visibilityMeters != null && weather.visibilityMeters < 1000 && (
                <p className="weather-visibility-warning" role="status">
                    Tầm nhìn dưới 1 km; chú ý sương mù và giảm tốc độ khi di chuyển.
                </p>
            )}

            <div className="details-grid">
                {details.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div className="detail-card" key={item.label}>
                            <Icon size={24} />

                            <div>
                                <p>{item.label}</p>
                                <h3>{item.value}</h3>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export default WeatherDetails;

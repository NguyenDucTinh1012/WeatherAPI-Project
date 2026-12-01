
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
    Thermometer
} from "lucide-react";
import { formatTime } from "../utils/weatherUtils";
import { formatTemperature } from "../utils/weatherUtils";
import useTemperatureUnit from "../hooks/useTemperatureUnit";

function WeatherDetails({ weather }) {
    const { unit } = useTemperatureUnit();

    if (!weather) {
        return null;
    }

    const windDirection = weather.windDirectionDegrees;
    const compassDirections = [
        "Bắc", "Đông Bắc", "Đông", "Đông Nam",
        "Nam", "Tây Nam", "Tây", "Tây Bắc",
    ];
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
                label: "Tầm nhìn",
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
            label: "Áp suất",
            value: `${weather.pressure} hPa`,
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


import {
    Droplets,
    Wind,
    Gauge,
    Sunrise,
    Sunset
} from "lucide-react";

function WeatherDetails({ weather }) {

    if (!weather) {
        return null;
    }

    const details = [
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
        {
            label: "Áp suất",
            value: `${weather.pressure} hPa`,
            icon: Gauge
        },
        {
            label: "Bình minh",
            value: weather.sunrise,
            icon: Sunrise
        },
        {
            label: "Hoàng hôn",
            value: weather.sunset,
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

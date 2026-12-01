
import { MapPin } from "lucide-react";

function CurrentWeather({ weather }) {

    if (!weather) {
        return null;
    }

    const iconUrl = `https://openweathermap.org/img/wn/${weather.icon}@4x.png`;

    return (
        <section className="current-weather">
            <div className="weather-location">
                <MapPin size={18} />
                <span>
                    {weather.city}, {weather.country}
                </span>
            </div>

            <div className="weather-main">
                <div>
                    <h1>{Math.round(weather.temperature)}°C</h1>
                    <p>{weather.description}</p>
                    <span>
                        Cảm giác như {Math.round(weather.feelsLike)}°C
                    </span>
                </div>

                <img
                    src={iconUrl}
                    alt={weather.description}
                />
            </div>
        </section>
    );
}

export default CurrentWeather;

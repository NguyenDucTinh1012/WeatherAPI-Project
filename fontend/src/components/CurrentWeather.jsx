
import { Clock3, MapPin } from "lucide-react";
import { formatTemperature, formatWeatherTime } from "../utils/weatherUtils";
import useTemperatureUnit from "../hooks/useTemperatureUnit";

function CurrentWeather({ weather }) {
    const { unit } = useTemperatureUnit();

    if (!weather) {
        return null;
    }

    const iconUrl = `https://openweathermap.org/img/wn/${weather.icon}@4x.png`;

    return (
        <section className="current-weather">
            <div className="weather-location">
                <MapPin size={18} />
                <span>
                    {weather.address || `${weather.city}, ${weather.country}`}
                </span>
            </div>
            {weather.locationSource === "OpenStreetMap" && (
                <p className="weather-location-attribution">
                    Địa danh:{" "}
                    <a
                        href="https://www.openstreetmap.org/copyright"
                        target="_blank"
                        rel="noreferrer"
                    >
                        © OpenStreetMap contributors
                    </a>
                </p>
            )}
            {weather.locationSource === "GeoNames" && (
                <p className="weather-location-attribution">
                    Địa danh từ{" "}
                    <a
                        href="https://www.geonames.org/"
                        target="_blank"
                        rel="noreferrer"
                    >
                        GeoNames
                    </a>
                </p>
            )}
            <div className="weather-main">
                <div>
                    <h1>{formatTemperature(weather.temperature, unit)}</h1>
                    <p>{weather.description}</p>
                    <span>
                        Cảm giác như {formatTemperature(weather.feelsLike, unit)}
                    </span>
                    {weather.observedAt && (
                        <span className="weather-updated-at">
                            <Clock3 size={14} />
                            Cập nhật {formatWeatherTime(weather.observedAt)}
                        </span>
                    )}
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

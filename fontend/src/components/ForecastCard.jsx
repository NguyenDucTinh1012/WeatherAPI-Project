
import {
    formatDate,
    formatTemperature,
} from "../utils/weatherUtils";
import useTemperatureUnit from "../hooks/useTemperatureUnit";

function ForecastCard({ forecast, isSelected, onSelect }) {
    const { unit } = useTemperatureUnit();

    const iconUrl =
        `https://openweathermap.org/img/wn/${forecast.icon}@2x.png`;

    return (
        <button
            className={`forecast-card ${isSelected ? "is-selected" : ""}`}
            type="button"
            onClick={onSelect}
            aria-pressed={isSelected}
            aria-label={`Xem chi tiết thời tiết ${formatDate(forecast.date)}`}
        >
            <h3>{formatDate(forecast.date)}</h3>

            <img
                src={iconUrl}
                alt={forecast.description}
            />

            <p>{forecast.description}</p>

            <div className="forecast-temperature">
                <strong>
                    {formatTemperature(forecast.maxTemperature, unit)}
                </strong>

                <span>
                    {formatTemperature(forecast.minTemperature, unit)}
                </span>
            </div>
            <p className="forecast-rain-chance">
                Khả năng mưa {forecast.precipitationProbability ?? 0}% ·{" "}
                {Number(forecast.rainAmount ?? 0).toFixed(1)} mm
            </p>
        </button>
    );
}

export default ForecastCard;

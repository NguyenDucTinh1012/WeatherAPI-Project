
function ForecastCard({ forecast }) {

    const iconUrl =
        `https://openweathermap.org/img/wn/${forecast.icon}@2x.png`;

    return (
        <div className="forecast-card">
            <h3>{forecast.date}</h3>

            <img
                src={iconUrl}
                alt={forecast.description}
            />

            <p>{forecast.description}</p>

            <div className="forecast-temperature">
                <strong>
                    {Math.round(forecast.maxTemperature)}°
                </strong>

                <span>
                    {Math.round(forecast.minTemperature)}°
                </span>
            </div>
        </div>
    );
}

export default ForecastCard;

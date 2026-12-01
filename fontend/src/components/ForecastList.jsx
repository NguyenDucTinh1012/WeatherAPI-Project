
import ForecastCard from "./ForecastCard";

function ForecastList({ forecasts }) {

    if (!forecasts || forecasts.length === 0) {
        return null;
    }

    return (
        <section className="forecast-section">
            <h2>Dự báo 5 ngày tới</h2>

            <div className="forecast-list">
                {forecasts.map((item, index) => (
                    <ForecastCard
                        key={`${item.date}-${index}`}
                        forecast={item}
                    />
                ))}
            </div>
        </section>
    );
}

export default ForecastList;

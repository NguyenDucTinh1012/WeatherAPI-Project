
import { useState } from "react";
import ForecastCard from "./ForecastCard";
import ForecastDayDetails from "./ForecastDayDetails";

function ForecastList({
    forecasts,
    title = "Dự báo 7 ngày tới",
    locationSource,
}) {
    const [selectedDate, setSelectedDate] = useState(null);
    const selectedForecast = forecasts?.find(
        (forecast) => forecast.date === selectedDate,
    );

    if (!forecasts || forecasts.length === 0) {
        return null;
    }

    return (
        <section className="forecast-section">
            <h2>{title}</h2>
            <p className="forecast-instruction">
                Chọn một ngày để xem thông tin thời tiết chi tiết.
            </p>

            <div className="forecast-list">
                {forecasts.map((item, index) => (
                    <ForecastCard
                        key={`${item.date}-${index}`}
                        forecast={item}
                        isSelected={selectedDate === item.date}
                        onSelect={() => setSelectedDate(item.date)}
                    />
                ))}
            </div>
            {selectedForecast && (
                <ForecastDayDetails forecast={selectedForecast} />
            )}
            <p className="forecast-data-attribution">
                Dữ liệu dự báo từ{" "}
                <a
                    href="https://open-meteo.com/"
                    target="_blank"
                    rel="noreferrer"
                >
                    Open-Meteo
                </a>
                {locationSource === "OpenStreetMap" && (
                    <>
                        {" · "}Địa điểm từ{" "}
                        <a
                            href="https://www.openstreetmap.org/copyright"
                            target="_blank"
                            rel="noreferrer"
                        >
                            © OpenStreetMap contributors
                        </a>
                    </>
                )}
                {locationSource === "GeoNames" && (
                    <>
                        {" · "}Địa danh từ{" "}
                        <a
                            href="https://www.geonames.org/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            GeoNames
                        </a>
                    </>
                )}
            </p>
        </section>
    );
}

export default ForecastList;

import { useMemo } from "react";

function WindyMap({ latitude, longitude, overlay }) {
  const frameUrl = useMemo(() => {
    const params = new URLSearchParams({
      lat: String(latitude),
      lon: String(longitude),
      detailLat: String(latitude),
      detailLon: String(longitude),
      width: "900",
      height: "560",
      zoom: "6",
      level: "surface",
      overlay,
      product: "ecmwf",
      menu: "",
      message: "",
      marker: "true",
      calendar: "now",
      pressure: "true",
      type: "map",
      location: "coordinates",
      detail: "true",
      metricWind: "km/h",
      metricTemp: "°C",
    });

    return `https://embed.windy.com/embed2.html?${params.toString()}`;
  }, [latitude, longitude, overlay]);

  return (
    <div className="windy-map-panel">
      <iframe
        className="windy-map-frame"
        src={frameUrl}
        title="Bản đồ thời tiết Windy"
        loading="lazy"
        allowFullScreen
      />
    </div>
  );
}

export default WindyMap;

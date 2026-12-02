import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const RADAR_METADATA_URL = "https://api.rainviewer.com/public/weather-maps.json";

function RadarMap({ latitude, longitude }) {
  const mapElement = useRef(null);
  const mapInstance = useRef(null);
  const radarLayer = useRef(null);
  const locationMarker = useRef(null);
  const initialCenter = useRef([latitude, longitude]);
  const [frames, setFrames] = useState([]);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const map = L.map(mapElement.current, {
      center: initialCenter.current,
      zoom: 6,
      minZoom: 2,
      maxZoom: 7,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    locationMarker.current = L.circleMarker(initialCenter.current, {
      radius: 6,
      color: "#fff",
      weight: 2,
      fillColor: "#4f46e5",
      fillOpacity: 1,
    }).addTo(map);
    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
      radarLayer.current = null;
      locationMarker.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstance.current) {
      return;
    }

    mapInstance.current.setView(
      [latitude, longitude],
      mapInstance.current.getZoom(),
    );
    locationMarker.current?.setLatLng([latitude, longitude]);
  }, [latitude, longitude]);

  useEffect(() => {
    let active = true;
    let refreshTimer;

    const loadRadarFrames = async () => {
      try {
        const response = await fetch(RADAR_METADATA_URL);
        if (!response.ok) {
          throw new Error(`Radar API trả về HTTP ${response.status}.`);
        }

        const metadata = await response.json();
        const radarFrames = metadata.radar?.past;
        if (!Array.isArray(radarFrames) || radarFrames.length === 0) {
          throw new Error("Hiện không có khung hình radar mưa.");
        }

        if (active) {
          setFrames(
            radarFrames.map((frame) => ({
              ...frame,
              host: metadata.host,
            })),
          );
          setFrameIndex(radarFrames.length - 1);
          setError("");
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "Không thể tải dữ liệu radar.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadRadarFrames();
    refreshTimer = window.setInterval(loadRadarFrames, 10 * 60 * 1000);

    return () => {
      active = false;
      window.clearInterval(refreshTimer);
    };
  }, []);

  useEffect(() => {
    if (!mapInstance.current || frames.length === 0) {
      return;
    }

    const frame = frames[frameIndex];
    if (!frame) {
      return;
    }

    if (radarLayer.current) {
      mapInstance.current.removeLayer(radarLayer.current);
    }

    radarLayer.current = L.tileLayer(
      `${frame.host}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`,
      { opacity: 0.72, maxNativeZoom: 7, attribution: "RainViewer" },
    ).addTo(mapInstance.current);
  }, [frameIndex, frames]);

  useEffect(() => {
    if (!isPlaying || frames.length < 2) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setFrameIndex((current) => (current + 1) % frames.length);
    }, 900);

    return () => window.clearInterval(timer);
  }, [frames.length, isPlaying]);

  const selectedFrame = frames[frameIndex];
  const timestamp = selectedFrame
    ? new Date(selectedFrame.time * 1000).toLocaleString("vi-VN", {
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className="radar-map-panel">
      <div
        className="radar-map"
        ref={mapElement}
        role="application"
        aria-label="Bản đồ radar mưa"
      />

      <div className="radar-timeline">
        <button
          type="button"
          className="radar-play-button"
          onClick={() => setIsPlaying((playing) => !playing)}
          disabled={frames.length < 2}
          aria-label={isPlaying ? "Tạm dừng radar" : "Phát radar"}
        >
          {isPlaying ? "Tạm dừng" : "Phát"}
        </button>
        <input
          type="range"
          min="0"
          max={Math.max(frames.length - 1, 0)}
          value={frameIndex}
          onChange={(event) => {
            setIsPlaying(false);
            setFrameIndex(Number(event.target.value));
          }}
          disabled={frames.length === 0}
          aria-label="Thời điểm radar"
        />
        <span className="radar-timestamp">
          {loading ? "Đang tải..." : timestamp || "Chưa có dữ liệu"}
        </span>
      </div>

      {error && (
        <p className="radar-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default RadarMap;

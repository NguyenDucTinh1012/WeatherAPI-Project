
import { CloudSun, MapPin } from "lucide-react";

function Header({ onGetLocation }) {
    return (
        <header className="header">
            <div className="logo">
                <CloudSun size={32} />
                <span>WeatherApp</span>
            </div>

            <button
                className="location-button"
                onClick={onGetLocation}
            >
                <MapPin size={18} />
                Vị trí của tôi
            </button>
        </header>
    );
}

export default Header;

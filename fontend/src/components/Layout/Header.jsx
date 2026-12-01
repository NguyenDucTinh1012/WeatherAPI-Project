
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import useTemperatureUnit from "../../hooks/useTemperatureUnit";

function Header() {
  const { theme, toggleTheme } = useTheme();
  const { unit, toggleUnit } = useTemperatureUnit();

  return (
    <header className="header">
      <div>
        <h2>Weather Overview</h2>
        <p className="text-secondary">
          Discover the weather around you
        </p>
      </div>

      <div className="header-actions">
        <button
          className="unit-toggle-button"
          onClick={toggleUnit}
          aria-label={`Đổi sang độ ${unit === "C" ? "Fahrenheit" : "Celsius"}`}
          title="Đổi đơn vị nhiệt độ"
        >
          °{unit}
        </button>
        <button
          className="theme-button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={21} /> : <Moon size={21} />}
        </button>
      </div>
    </header>
  );
}

export default Header;

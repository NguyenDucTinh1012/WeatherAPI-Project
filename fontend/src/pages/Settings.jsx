
import { useTheme } from "../context/ThemeContext";

function Settings() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="page-content">
      <h1 className="page-title">Settings</h1>
      <p className="page-description">
        Tùy chỉnh trải nghiệm sử dụng ứng dụng.
      </p>

      <section className="weather-panel settings-appearance-panel">
        <h3>Appearance</h3>

        <p className="settings-theme-description">
          Current theme: {theme}
        </p>

        <button
          className="primary-button settings-theme-button"
          onClick={toggleTheme}
        >
          Switch to {theme === "dark" ? "Light" : "Dark"} Mode
        </button>
      </section>
    </div>
  );
}

export default Settings;

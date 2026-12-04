
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CloudSun,
  MapPin,
  Heart,
  Settings,
  Radar,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Weather Forecast", path: "/forecast", icon: CloudSun },
  { label: "Explore Cities", path: "/cities", icon: MapPin },
  { label: "Favorite Cities", path: "/favorites", icon: Heart },
  { label: "Weather Radar", path: "/radar", icon: Radar },
  { label: "Settings", path: "/settings", icon: Settings },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <CloudSun size={30} />
        <span>Weatherly</span>
      </div>

      <p className="menu-heading">MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              aria-label={item.label}
              className={({ isActive }) =>
                `menu-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;


import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

function MainLayout() {
  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-area">
        <Header />
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;

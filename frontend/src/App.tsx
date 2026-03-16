import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import UploadLogs from "./pages/UploadLogs";
import Incidents from "./pages/Incidents";
import IncidentDetails from "./pages/IncidentDetails";
import { getHealth } from "./services/api";

export default function App() {
  const [healthStatus, setHealthStatus] = useState("unknown");

  useEffect(() => {
    let active = true;
    const load = async () => {
      const result = await getHealth();
      if (!active) return;
      setHealthStatus(result.data.status);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell min-h-screen">
        <div className="grid-overlay bg-grid min-h-screen bg-[length:40px_40px]">
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex-1">
              <Header healthStatus={healthStatus} />
              <main className="px-6 py-8">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/upload" element={<UploadLogs />} />
                  <Route path="/incidents" element={<Incidents />} />
                  <Route path="/incidents/:incidentId" element={<IncidentDetails />} />
                </Routes>
              </main>
            </div>
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
}

import { useState } from "react";
import { Database } from "lucide-react";
import { Link } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import EstimationPanel from "./EstimationPanel";

const EstimationGenerator = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="crm-shell min-h-screen bg-slate-50 flex">
      <div className="no-print">
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activePage="Estimator"
        />
      </div>

      <div className="crm-workspace flex-1 lg:ml-64 flex flex-col min-w-0">
        <div className="print:hidden">
          <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        </div>

        <main className="crm-main p-4 lg:p-8 space-y-6 text-slate-800 print:p-0 print:m-0">
          <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end print:hidden">
            <div>
              <p className="mb-2 flex items-center gap-2 text-[11px] font-extrabold tracking-[0.13em] text-(--crm-primary) uppercase">
                <span className="h-0.5 w-4 rounded-full bg-(--crm-accent)" aria-hidden="true" />
                Solar estimation
              </p>
              <h1 className="text-3xl leading-tight font-semibold lg:text-4xl">System Estimation Calculator</h1>
              <p className="mt-2 text-sm text-(--crm-muted)">
                Configure a solar system and calculate its bill of materials.
              </p>
            </div>
            <Link to="/estimationmanage" className="crm-btn crm-btn--secondary shrink-0">
              <Database size={15} aria-hidden="true" />
              Manage Data
            </Link>
          </header>

          <EstimationPanel showDownload showHeading={false} />
        </main>
      </div>
    </div>
  );
};

export default EstimationGenerator;

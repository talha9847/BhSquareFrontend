import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  UserPlus,
  FileText,
  Package,
  Truck,
  Hammer,
  Zap,
  ClipboardCheck,
  ChevronRight,
  RefreshCcw,
  Banknote,
  ShieldCheck,
  UploadCloud,
  SearchCheck,
  HandCoins,
  Wallet,
  BarChart3,
  Calendar,
  CalendarRange,
  FileDown,
  Calculator,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import axios from "axios";
import jsPDF from "jspdf";
import logo from "../../assets/logo.png";
import { Button } from "../ui";

const TREND_COLORS = {
  leads: "#1a5695",
  converted: "#10b981",
  completed: "#f39200",
};

const TREND_LEGEND = [
  { label: "New Leads", dotClass: "bg-[#1a5695]" },
  { label: "Converted", dotClass: "bg-emerald-500" },
  { label: "Completed", dotClass: "bg-[#f39200]" },
];

const formatShortDate = (value) => {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const ACTION_GROUPS = [
  {
    title: "Sales & onboarding",
    accentClass: "bg-[#1a5695]",
    iconClass: "bg-[#1a5695]/10 text-[#1a5695]",
    gridClass: "grid-cols-2 xl:grid-cols-4",
    items: [
      {
        label: "Leads",
        countKey: "pending_leads",
        description: "Potential customers",
        icon: Users,
        path: "/leads",
      },
      {
        label: "Customers",
        countKey: "active_customers",
        description: "Active customer files",
        icon: FileText,
        path: "/customers",
      },
      {
        label: "Govt. Reg",
        countKey: "registration_pending",
        description: "Subsidy & registration",
        icon: ClipboardCheck,
        path: "/registration",
      },
      {
        label: "Loan Process",
        countKey: "loan_pending",
        description: "Financing status",
        icon: Banknote,
        path: "/loans",
      },
    ],
  },
  {
    title: "Project execution",
    accentClass: "bg-sky-600",
    iconClass: "bg-sky-50 text-sky-700",
    gridClass: "grid-cols-2 xl:grid-cols-4",
    items: [
      {
        label: "Kit Prep",
        countKey: "kit_pending",
        description: "Material readiness",
        icon: Package,
        path: "/kitready",
      },
      {
        label: "Logistics",
        countKey: "dispatch_pending",
        description: "Delivery management",
        icon: Truck,
        path: "/dispatch",
      },
      {
        label: "Structure",
        countKey: "fab_pending",
        description: "On-site fabrication",
        icon: Hammer,
        path: "/fabrication",
      },
      {
        label: "Wiring",
        countKey: "wiring_pending",
        description: "Electrical finishing",
        icon: Zap,
        path: "/wiring",
      },
    ],
  },
  {
    title: "Closure & finance",
    accentClass: "bg-amber-500",
    iconClass: "bg-amber-50 text-amber-700",
    gridClass: "grid-cols-2 md:grid-cols-3 xl:grid-cols-5",
    items: [
      {
        label: "File Approval",
        countKey: "file_appr_pending",
        description: "Manager verification",
        icon: ShieldCheck,
        path: "/finalstage",
      },
      {
        label: "File Upload",
        countKey: "file_upload_pending",
        description: "Docs to be uploaded",
        icon: UploadCloud,
        path: "/finalstage",
      },
      {
        label: "Inspection",
        countKey: "inspection_pending",
        description: "Site safety review",
        icon: SearchCheck,
        path: "/finalstage",
      },
      {
        label: "Redeem",
        countKey: "redeem_pending",
        description: "Vendor/subsidy claims",
        icon: HandCoins,
        path: "/finalstage",
      },
      {
        label: "Disbursal",
        countKey: "disbursal_pending",
        description: "Final payment release",
        icon: Wallet,
        path: "/finalstage",
      },
    ],
  },
];

const PENDING_ACTION_KEYS = ACTION_GROUPS.flatMap((group) =>
  group.items
    .map((item) => item.countKey)
    .filter((key) => key !== "pending_leads" && key !== "active_customers"),
);

const PerformanceTrendsTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;

  const data = payload[0].payload;
  const leads = Number(data.total_leads) || 0;
  const converted = Number(data.converted_customers) || 0;
  const completed = Number(data.stage_9_done) || 0;
  const conversionRate = leads > 0 ? (converted / leads) * 100 : 0;

  return (
    <div className="min-w-[225px] rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
        {data.month}
      </p>
      <div className="mt-2.5 space-y-2">
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: TREND_COLORS.leads }}
            />
            New Leads
          </span>
          <span className="text-sm font-extrabold tabular-nums text-slate-900">
            {leads}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: TREND_COLORS.converted }}
            />
            Converted
          </span>
          <span className="text-sm font-extrabold tabular-nums text-slate-900">
            {converted}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: TREND_COLORS.completed }}
            />
            Completed
          </span>
          <span className="text-sm font-extrabold tabular-nums text-slate-900">
            {completed}
          </span>
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Conversion Rate
        </span>
        <span className="text-[11px] font-extrabold tabular-nums text-emerald-600">
          {conversionRate.toFixed(1)}%
        </span>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [counts, setCounts] = useState(() => {
    const saved = localStorage.getItem("solar_dash_cache");
    return saved ? JSON.parse(saved) : null;
  });

  // Analytics & Filter States
  const [analyticsData, setAnalyticsData] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [viewMode, setViewMode] = useState("preset");
  const [filters, setFilters] = useState({
    months: 3,
    startDate: "",
    endDate: "",
  });

  const [loading, setLoading] = useState(!counts);
  const [isSyncing, setIsSyncing] = useState(false);
  const navigate = useNavigate();

  const [reportLoading, setReportLoading] = useState(false);
  const [reportData, setReportData] = useState([]);

  const [reportFilters, setReportFilters] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });

  const downloadPDF = async () => {
    // 1. Create a hidden element to render the HTML
    const reportElement = document.createElement("div");
    reportElement.style.width = "750px"; // Fixed width for consistent PDF scaling
    reportElement.style.padding = "20px";
    reportElement.style.backgroundColor = "white";

    // 2. Group data by month
    const groupedData = reportData.reduce((acc, item) => {
      if (!acc[item.month]) acc[item.month] = [];
      acc[item.month].push(item);
      return acc;
    }, {});

    // 3. Build the HTML String
    let tableRows = "";
    Object.keys(groupedData).forEach((month) => {
      tableRows += `
      <tr>
        <td colspan="6" style="background-color: #f1f5f9; font-weight: bold; padding: 12px; border: 1px solid #e2e8f0; color: #1e293b;">
          ${month}
        </td>
      </tr>
    `;

      groupedData[month].forEach((item) => {
        tableRows += `
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0;">${item.customer_name}</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-size: 10px; width: 200px;">${item.address}</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; text-align: center;">${(item.total_capacity / 1000).toFixed(2)} kW</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; text-align: center;">${item.number_of_panels}</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0; text-align: center;">${item.panel_wattage}W</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0;">${item.source_name}</td>
        </tr>
      `;
      });
    });

    reportElement.innerHTML = `
    <div style="font-family: 'Helvetica', sans-serif; color: #334155;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #1a5695; padding-bottom: 20px; margin-bottom: 30px;">
        <div style="display: flex; align-items: center; gap: 15px;">
          <img src="${logo}" style="height: 170px;" />
       
        </div>
        <div style="text-align: right;">
          <h2 style="margin: 0; font-size: 16px; color: #1a5695;">Project Completion Report</h2>
          <p style="margin: 0; font-size: 11px;">Generated: ${new Date().toLocaleDateString()}</p>
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
        <thead>
          <tr style="background-color: #1a5695; color: #ffffff;">
            <th style="padding: 12px; border: 1px solid #1a5695; text-align: left;">Customer</th>
            <th style="padding: 12px; border: 1px solid #1a5695; text-align: left;">Site Address</th>
            <th style="padding: 12px; border: 1px solid #1a5695;">Capacity</th>
            <th style="padding: 12px; border: 1px solid #1a5695;">Panels</th>
            <th style="padding: 12px; border: 1px solid #1a5695;">Wattage</th>
            <th style="padding: 12px; border: 1px solid #1a5695; text-align: left;">Source</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
      
      <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 10px; color: #94a3b8; text-align: center;">
        This is a system-generated document from BHSquare SolarOS Dashboard.
      </div>
    </div>
  `;

    // 4. Generate PDF
    const doc = new jsPDF("p", "pt", "a4");

    try {
      await doc.html(reportElement, {
        callback: function (doc) {
          doc.save(
            `SolarOS_Report_${new Date().toISOString().slice(0, 10)}.pdf`,
          );
        },
        x: 20,
        y: 20,
        autoPaging: "text", // Handles page breaks better
        width: 550, // Target width in the PDF
        windowWidth: 750, // Virtual window width
      });
    } catch {
      // Export failures leave the dashboard unchanged.
    }
  };

  // 1. Fetch Summary Counts (Top Level Stats)
  const fetchCounts = useCallback(async (force = false) => {
    const lastFetch = localStorage.getItem("solar_dash_last_fetch");
    const now = Date.now();

    if (!force && lastFetch && now - parseInt(lastFetch) < 300000) {
      setLoading(false);
      return;
    }

    try {
      setIsSyncing(true);
      const res = await axios.get("/api/leads/pendingCounts", {
        withCredentials: true,
      });
      if (res.status === 200) {
        setCounts(res.data.data);
        localStorage.setItem("solar_dash_cache", JSON.stringify(res.data.data));
        localStorage.setItem("solar_dash_last_fetch", now.toString());
      }
    } catch {
      // Keep existing UI state when the request fails.
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  }, []);

  const fetchReportData = useCallback(async () => {
    setReportLoading(true);
    try {
      const res = await axios.post(
        `/api/leads/getCustomerReport`,
        {
          startDate: reportFilters.startDate,
          endDate: reportFilters.endDate,
        },
        {
          withCredentials: true,
        },
      );
      if (res.data.success) {
        setReportData(res.data.data);
      }
    } catch {
      // Keep existing UI state when the request fails.
    } finally {
      setReportLoading(false);
    }
  }, [reportFilters]);

  const [stageStats, setStageStats] = useState([]);
  const [stageLoading, setStageLoading] = useState(true);
  const fetchStageData = async () => {
    setStageLoading(true);
    try {
      const res = await axios.get(`/api/leads/getPendingStageCapacity`, {
        withCredentials: true,
      });
      if (res.status === 200) {
        setStageStats(res.data.data);
      }
    } catch {
      // Keep existing UI state when the request fails.
    } finally {
      setStageLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
    fetchStageData();
  }, [fetchReportData]);

  // 2. Fetch Lead Analytics (Using req.body)
  const fetchAnalytics = useCallback(async (payload) => {
    setAnalyticsLoading(true);
    try {
      const res = await axios.post("/api/leads/getLeadAnalytics", payload, {
        withCredentials: true,
      });
      if (res.data.success) {
        setAnalyticsData(res.data.data);
      }
    } catch {
      // Keep existing UI state when the request fails.
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
    // Fetch analytics whenever the preset month changes
    if (viewMode === "preset") {
      fetchAnalytics({ months: filters.months });
    }
  }, [fetchCounts, fetchAnalytics, filters.months, viewMode]);

  const handleCustomSearch = () => {
    if (filters.startDate && filters.endDate) {
      fetchAnalytics({
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }
  };

  const actionCount = (key) => Number(counts?.[key]) || 0;

  const totalPendingActions = PENDING_ACTION_KEYS.reduce(
    (sum, key) => sum + actionCount(key),
    0,
  );

  const totalPipelineKw = stageStats.reduce(
    (sum, stage) =>
      sum + (parseFloat(stage.pending_capacity_kw) / 1000 || 0),
    0,
  );

  const rangeLabel =
    viewMode === "preset"
      ? `Last ${filters.months} ${filters.months === 1 ? "month" : "months"}`
      : filters.startDate && filters.endDate
        ? `${formatShortDate(filters.startDate)} – ${formatShortDate(filters.endDate)}`
        : "Custom range";

  const isCustomRangeValid = Boolean(
    filters.startDate &&
      filters.endDate &&
      filters.startDate <= filters.endDate,
  );

  const kpiItems = [
    {
      label: "Active projects",
      value: loading ? null : actionCount("active_customers"),
      hint: "Customers in progress",
      icon: Users,
      toneClass: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Open leads",
      value: loading ? null : actionCount("pending_leads"),
      hint: "Awaiting conversion",
      icon: UserPlus,
      toneClass: "bg-blue-50 text-[#1a5695]",
    },
    {
      label: "Pending actions",
      value: loading ? null : totalPendingActions,
      hint: "Across lifecycle queues",
      icon: ClipboardCheck,
      toneClass: "bg-amber-50 text-amber-700",
    },
    {
      label: "Pipeline load",
      value: stageLoading ? null : totalPipelineKw.toFixed(2),
      suffix: "kW",
      hint: "Pending system capacity",
      icon: Zap,
      toneClass: "bg-slate-100 text-slate-700",
    },
  ];

  return (
    <div className="crm-shell min-h-screen bg-[#f6f8fb] flex">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="crm-workspace flex-1 lg:ml-64 flex flex-col min-h-screen">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main className="crm-main mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          <div className="space-y-6">
            {/* Page header */}
            <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#f39200]"
                    aria-hidden="true"
                  />
                  SolarOS · Operations overview
                </p>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Dashboard
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-500">
                  <span>
                    Lead conversion, pending queues, and pipeline workload at a
                    glance.
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                      aria-hidden="true"
                    />
                    {counts?.active_customers || 0} active projects
                  </span>
                </div>
              </div>

              <div className="flex w-full shrink-0 flex-col gap-2.5 sm:flex-row lg:w-auto">
                <Button
                  variant="secondary"
                  icon={RefreshCcw}
                  loading={isSyncing}
                  onClick={() => fetchCounts(true)}
                  className="w-full sm:w-auto"
                >
                  Sync Data
                </Button>
                <Button
                  variant="primary"
                  icon={Calculator}
                  onClick={() => navigate("/estimation")}
                  className="w-full sm:w-auto"
                >
                  Generate Estimation
                </Button>
              </div>
            </header>

            {/* KPI summary strip */}
            <section
              className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200/70 shadow-sm lg:grid-cols-4"
              aria-label="Key performance indicators"
            >
              {kpiItems.map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div key={kpi.label} className="min-w-0 bg-white p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">
                        {kpi.label}
                      </p>
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${kpi.toneClass}`}
                      >
                        <Icon size={15} aria-hidden="true" />
                      </span>
                    </div>
                    {kpi.value === null ? (
                      <span className="mt-3 block h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
                    ) : (
                      <p className="mt-3 flex items-baseline gap-1.5 text-2xl font-extrabold tabular-nums tracking-tight text-slate-900">
                        {kpi.value}
                        {kpi.suffix && (
                          <span className="text-xs font-bold text-slate-500">
                            {kpi.suffix}
                          </span>
                        )}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] font-medium text-slate-500">
                      {kpi.hint}
                    </p>
                  </div>
                );
              })}
            </section>

            {/* Analytics + reports */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* Performance Trends */}
              <section className="crm-surface min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 xl:col-span-8">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#1a5695]/10 text-[#1a5695]">
                    <BarChart3 size={20} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold tracking-tight text-slate-900">
                        Performance Trends
                      </h2>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        {rangeLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Lead conversion and project completion across the selected
                      period.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-3 border-y border-slate-100 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div
                      className="inline-flex rounded-xl bg-slate-100 p-1"
                      role="group"
                      aria-label="Date range mode"
                    >
                      <button
                        type="button"
                        onClick={() => setViewMode("preset")}
                        aria-pressed={viewMode === "preset"}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                          viewMode === "preset"
                            ? "bg-white text-[#1a5695] shadow-sm"
                            : "text-slate-500 hover:text-slate-700"
                        }`}
                      >
                        <Calendar size={13} aria-hidden="true" />
                        Presets
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("custom")}
                        aria-pressed={viewMode === "custom"}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                          viewMode === "custom"
                            ? "bg-white text-[#1a5695] shadow-sm"
                            : "text-slate-500 hover:text-slate-700"
                        }`}
                      >
                        <CalendarRange size={13} aria-hidden="true" />
                        Custom
                      </button>
                    </div>

                    {viewMode === "preset" ? (
                      <div
                        className="inline-flex items-center gap-1"
                        role="group"
                        aria-label="Preset range"
                      >
                        {[1, 3, 6, 12].map((m) => (
                          <button
                            type="button"
                            key={m}
                            onClick={() =>
                              setFilters((prev) => ({ ...prev, months: m }))
                            }
                            aria-pressed={filters.months === m}
                            className={`h-9 min-w-11 rounded-lg border px-2.5 text-[11px] font-extrabold tabular-nums transition ${
                              filters.months === m
                                ? "border-[#1a5695] bg-[#1a5695] text-white shadow-sm"
                                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            {m}M
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="date"
                          aria-label="Custom range start date"
                          value={filters.startDate}
                          max={filters.endDate || undefined}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              startDate: e.target.value,
                            }))
                          }
                          className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 outline-none transition focus:border-[#1a5695] focus:ring-2 focus:ring-[#1a5695]/15"
                        />
                        <span className="text-[11px] font-bold text-slate-500">
                          to
                        </span>
                        <input
                          type="date"
                          aria-label="Custom range end date"
                          value={filters.endDate}
                          min={filters.startDate || undefined}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              endDate: e.target.value,
                            }))
                          }
                          className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 outline-none transition focus:border-[#1a5695] focus:ring-2 focus:ring-[#1a5695]/15"
                        />
                        <button
                          type="button"
                          onClick={handleCustomSearch}
                          disabled={!isCustomRangeValid}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1a5695] px-3 text-[11px] font-bold text-white transition hover:bg-[#14487e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5695]/35 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <SearchCheck size={14} aria-hidden="true" />
                          Apply
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-slate-500">
                    {TREND_LEGEND.map((item) => (
                      <span
                        key={item.label}
                        className="inline-flex items-center gap-1.5"
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${item.dotClass}`}
                          aria-hidden="true"
                        />
                        {item.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 h-[300px] w-full sm:h-[320px]">
                  {analyticsLoading ? (
                    <div
                      className="flex h-full w-full flex-col rounded-xl border border-slate-100 bg-slate-50/60 p-5"
                      role="status"
                      aria-label="Loading performance trends"
                    >
                      <div className="flex flex-1 items-end gap-3 sm:gap-5">
                        {[42, 65, 50, 78, 58, 88, 70, 60, 82, 52, 74, 63].map(
                          (height, index) => (
                            <div
                              key={index}
                              className="flex-1 animate-pulse rounded-t-md bg-slate-200/70"
                              style={{ height: `${height}%` }}
                            />
                          ),
                        )}
                      </div>
                      <div className="mt-4 flex justify-between">
                        {Array.from({ length: 6 }).map((_, index) => (
                          <span
                            key={index}
                            className="h-2 w-10 animate-pulse rounded bg-slate-200/70"
                          />
                        ))}
                      </div>
                    </div>
                  ) : analyticsData.length === 0 ? (
                    <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center">
                      <BarChart3
                        className="text-slate-300"
                        size={26}
                        aria-hidden="true"
                      />
                      <p className="mt-2 text-sm font-bold text-slate-600">
                        No trend data for this period
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        Try a wider preset range or adjust your custom dates.
                      </p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analyticsData}
                        margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                        barGap={4}
                        barCategoryGap="28%"
                      >
                        <defs>
                          <linearGradient
                            id="colorLeads"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor={TREND_COLORS.leads} />
                          </linearGradient>
                          <linearGradient
                            id="colorConverted"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#34d399" />
                            <stop
                              offset="100%"
                              stopColor={TREND_COLORS.converted}
                            />
                          </linearGradient>
                          <linearGradient
                            id="colorCompleted"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#fbbf24" />
                            <stop
                              offset="100%"
                              stopColor={TREND_COLORS.completed}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#e2e8f0"
                        />
                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tickMargin={10}
                          tick={{
                            fill: "#64748b",
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          allowDecimals={false}
                          width={38}
                          tick={{
                            fill: "#64748b",
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        />
                        <Tooltip
                          cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                          content={<PerformanceTrendsTooltip />}
                        />
                        <Bar
                          name="New Leads"
                          dataKey="total_leads"
                          fill="url(#colorLeads)"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={28}
                          animationDuration={900}
                        />
                        <Bar
                          name="Converted"
                          dataKey="converted_customers"
                          fill="url(#colorConverted)"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={28}
                          animationDuration={1050}
                        />
                        <Bar
                          name="Completed"
                          dataKey="stage_9_done"
                          fill="url(#colorCompleted)"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={28}
                          animationDuration={1200}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </section>

              {/* Completion Reports */}
              <section className="crm-surface flex min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 xl:col-span-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#1a5695]/10 text-[#1a5695]">
                    <FileText size={20} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold tracking-tight text-slate-900">
                        Completion Reports
                      </h2>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        Stage 9
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Export completed project records for a selected date range.
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                    Customers found
                  </p>
                  {reportLoading ? (
                    <span className="mt-2 block h-8 w-16 animate-pulse rounded-lg bg-slate-200/70" />
                  ) : (
                    <p
                      className="mt-1 text-3xl font-extrabold tabular-nums tracking-tight text-slate-900"
                      aria-live="polite"
                    >
                      {reportData.length}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] font-medium text-slate-500">
                    In the selected date range
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                  <label className="block min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      From
                    </span>
                    <input
                      type="date"
                      value={reportFilters.startDate}
                      max={reportFilters.endDate || undefined}
                      onChange={(e) =>
                        setReportFilters((prev) => ({
                          ...prev,
                          startDate: e.target.value,
                        }))
                      }
                      className="mt-1.5 h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#1a5695] focus:ring-2 focus:ring-[#1a5695]/15"
                    />
                  </label>
                  <label className="block min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      To
                    </span>
                    <input
                      type="date"
                      value={reportFilters.endDate}
                      min={reportFilters.startDate || undefined}
                      onChange={(e) =>
                        setReportFilters((prev) => ({
                          ...prev,
                          endDate: e.target.value,
                        }))
                      }
                      className="mt-1.5 h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#1a5695] focus:ring-2 focus:ring-[#1a5695]/15"
                    />
                  </label>
                </div>

                <div className="mt-auto pt-5">
                  <Button
                    variant="primary"
                    icon={FileDown}
                    loading={reportLoading}
                    disabled={reportLoading || reportData.length === 0}
                    onClick={downloadPDF}
                    block
                  >
                    Download PDF
                  </Button>
                  <p className="mt-2 text-center text-[11px] font-medium text-slate-500">
                    Includes customer, capacity, panel, and source details.
                  </p>
                </div>
              </section>
            </div>

            {/* Pipeline Distribution */}
            <section className="crm-surface min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
                    <Zap size={20} fill="currentColor" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold tracking-tight text-slate-900">
                        Pipeline Distribution
                      </h2>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                          aria-hidden="true"
                        />
                        Live
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Pending files and capacity across each lifecycle stage.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                  <Zap
                    size={16}
                    className="shrink-0 text-amber-500"
                    fill="currentColor"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      Total system load
                    </p>
                    <p className="text-base font-extrabold tabular-nums text-slate-900">
                      {stageLoading ? "—" : `${totalPipelineKw.toFixed(2)} kW`}
                    </p>
                  </div>
                </div>
              </div>

              {stageLoading ? (
                <div
                  className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                  role="status"
                  aria-label="Loading pipeline distribution"
                >
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="animate-pulse rounded-xl border border-slate-200/70 bg-slate-50/60 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="h-3.5 w-28 rounded bg-slate-200/80" />
                        <div className="h-5 w-14 rounded-full bg-slate-200/80" />
                      </div>
                      <div className="mt-4 h-6 w-24 rounded bg-slate-200/80" />
                      <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200/80" />
                      <div className="mt-3 h-3 w-20 rounded bg-slate-200/80" />
                    </div>
                  ))}
                </div>
              ) : stageStats.length === 0 ? (
                <div className="mt-5 flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center">
                  <Zap
                    className="text-slate-300"
                    size={26}
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-sm font-bold text-slate-600">
                    No pipeline workload data available
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Stage capacity will appear once pending files are available.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {stageStats.map((stage) => {
                    const capacityKw =
                      parseFloat(stage.pending_capacity_kw) / 1000 || 0;
                    const percentage = Math.min((capacityKw / 10) * 100, 100);
                    const fileCount = Number(stage.pending_count) || 0;
                    const hasLoad = capacityKw > 0;
                    const isHighLoad = capacityKw > 5;
                    const averageLoad =
                      hasLoad && fileCount > 0
                        ? (capacityKw / fileCount).toFixed(1)
                        : "0.0";

                    return (
                      <button
                        type="button"
                        key={stage.stage_id ?? stage.stage_name}
                        onClick={() => navigate(stage.url)}
                        className={`group flex flex-col rounded-xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5695]/40 focus-visible:ring-offset-2 ${
                          hasLoad
                            ? "border-slate-200/80 bg-white hover:-translate-y-0.5 hover:border-[#1a5695]/35 hover:shadow-md"
                            : "border-slate-200/60 bg-slate-50/60 hover:bg-white hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3
                              className={`truncate text-sm font-bold transition-colors ${
                                hasLoad
                                  ? "text-slate-800 group-hover:text-[#1a5695]"
                                  : "text-slate-500"
                              }`}
                            >
                              {stage.stage_name}
                            </h3>
                            <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                              {fileCount} pending{" "}
                              {fileCount === 1 ? "file" : "files"}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isHighLoad
                                ? "bg-rose-50 text-rose-700"
                                : hasLoad
                                  ? "bg-blue-50 text-[#1a5695]"
                                  : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {isHighLoad
                              ? "High load"
                              : hasLoad
                                ? "Active"
                                : "Idle"}
                          </span>
                        </div>

                        <div className="mt-3 flex items-baseline gap-1.5">
                          <Zap
                            size={13}
                            className={
                              hasLoad
                                ? isHighLoad
                                  ? "text-rose-500"
                                  : "text-amber-500"
                                : "text-slate-300"
                            }
                            fill="currentColor"
                            aria-hidden="true"
                          />
                          <span
                            className={`text-lg font-extrabold tabular-nums tracking-tight ${
                              hasLoad ? "text-slate-900" : "text-slate-500"
                            }`}
                          >
                            {capacityKw.toFixed(2)}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            kW
                          </span>
                        </div>

                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              isHighLoad ? "bg-rose-500" : "bg-[#1a5695]"
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                            <Users size={12} aria-hidden="true" />
                            Avg {averageLoad} kW / file
                          </span>
                          <ChevronRight
                            size={15}
                            className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#1a5695]"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Pending Actions */}
            <section className="space-y-4" aria-labelledby="pending-actions-title">
              <div>
                <h2
                  id="pending-actions-title"
                  className="text-base font-extrabold tracking-tight text-slate-900"
                >
                  Pending Actions
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  Open a queue to review and process pending files.
                </p>
              </div>

              {ACTION_GROUPS.map((group) => {
                const groupTotal = group.items.reduce(
                  (sum, item) => sum + actionCount(item.countKey),
                  0,
                );

                return (
                  <div key={group.title}>
                    <div className="mb-2.5 flex items-center gap-3">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${group.accentClass}`}
                        aria-hidden="true"
                      />
                      <h3 className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                        {group.title}
                      </h3>
                      <span
                        className="h-px flex-1 bg-slate-200/80"
                        aria-hidden="true"
                      />
                      <span className="text-[11px] font-bold tabular-nums text-slate-500">
                        {loading ? "—" : `${groupTotal} pending`}
                      </span>
                    </div>

                    <div className={`grid gap-3 ${group.gridClass}`}>
                      {loading
                        ? Array.from({ length: group.items.length }).map(
                            (_, index) => (
                              <div
                                key={index}
                                className="h-[118px] animate-pulse rounded-xl border border-slate-200/70 bg-white p-4"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="h-9 w-9 rounded-lg bg-slate-100" />
                                  <span className="h-4 w-4 rounded bg-slate-100" />
                                </div>
                                <span className="mt-3 block h-3 w-20 rounded bg-slate-100" />
                                <span className="mt-2 block h-6 w-12 rounded bg-slate-100" />
                              </div>
                            ),
                          )
                        : group.items.map((item) => {
                            const count = actionCount(item.countKey);
                            const Icon = item.icon;

                            return (
                              <button
                                type="button"
                                key={item.label}
                                onClick={() => navigate(item.path)}
                                className="group flex min-w-0 flex-col rounded-xl border border-slate-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1a5695]/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5695]/40 focus-visible:ring-offset-2"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${group.iconClass}`}
                                  >
                                    <Icon size={17} aria-hidden="true" />
                                  </span>
                                  <ChevronRight
                                    size={16}
                                    className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#1a5695]"
                                    aria-hidden="true"
                                  />
                                </div>
                                <p className="mt-3 truncate text-xs font-bold text-slate-500">
                                  {item.label}
                                </p>
                                <p
                                  className={`mt-0.5 text-2xl font-extrabold tabular-nums tracking-tight ${
                                    count > 0 ? "text-slate-900" : "text-slate-500"
                                  }`}
                                >
                                  {count}
                                </p>
                                <p className="mt-1 truncate text-[11px] font-medium text-slate-500">
                                  {item.description}
                                </p>
                              </button>
                            );
                          })}
                    </div>
                  </div>
                );
              })}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;

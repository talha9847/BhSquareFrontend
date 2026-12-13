import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  X,
  Loader2,
  Clock,
  Save,
  Zap,
  Calculator,
  Edit3,
  ChevronRight,
  ChevronDown,
  IndianRupee,
  User,
  Users,
  Filter,
  Inbox,
  CheckCircle2,
  FileDown,
  FileSpreadsheet,
} from "lucide-react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { toast } from "react-toastify";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  exportCommissionExcel,
  exportCommissionPdf,
} from "../../utils/commissionExport";

const hasAssignedCommission = (item) =>
  item?.commission !== null &&
  item?.commission !== undefined &&
  item?.commission !== "" &&
  !Number.isNaN(Number(item?.commission));

const getEffectiveCommission = (item) => {
  if (hasAssignedCommission(item)) {
    return Number(item.commission);
  }

  return (
    (Number(item?.total_kw) || 0) * (Number(item?.commission_per_kw) || 0)
  );
};

const getEffectiveRate = (item) => {
  const totalKw = Number(item?.total_kw) || 0;

  if (hasAssignedCommission(item) && totalKw > 0) {
    return Number(item.commission) / totalKw;
  }

  return Number(item?.commission_per_kw) || 0;
};

const toInputValue = (value) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "";
  return String(Number(numeric.toFixed(2)));
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const getInitials = (name) =>
  String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "all", label: "All Statuses" },
];

const FabricatorCommission = () => {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tableLoading, setTableLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFabricator, setSelectedFabricator] = useState("all");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);

  const [leads, setLeads] = useState([]);
  const [activeItem, setActiveItem] = useState(null);

  // Form State
  const [rateValue, setRateValue] = useState("");
  const [commissionValue, setCommissionValue] = useState("");
  const [status, setStatus] = useState("pending");

  const getCommissionData = useCallback(async () => {
    setTableLoading(true);
    try {
      const res = await axios.get(`/api/wiring/getFabricatorCommissions`, {
        params: { status: statusFilter },
        withCredentials: true,
      });
      if (res.status === 200) setLeads(res.data.data || []);
    } catch {
      toast.error("Failed to load records");
    } finally {
      setTableLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    getCommissionData();
  }, [getCommissionData]);

  const fabricatorOptions = useMemo(() => {
    return [...new Set(leads.map((item) => item.fabricator_name).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }, [leads]);

  useEffect(() => {
    if (
      selectedFabricator !== "all" &&
      !fabricatorOptions.includes(selectedFabricator)
    ) {
      setSelectedFabricator("all");
    }
  }, [fabricatorOptions, selectedFabricator]);

  const scopedItems = useMemo(() => {
    if (selectedFabricator === "all") return leads;
    return leads.filter(
      (item) => item.fabricator_name === selectedFabricator,
    );
  }, [leads, selectedFabricator]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return scopedItems;

    return scopedItems.filter((item) =>
      [item.customer_name, item.fabricator_name, item.mobile, item.type]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [scopedItems, searchQuery]);

  const summary = useMemo(() => {
    return scopedItems.reduce(
      (acc, item) => {
        acc.totalAmount += getEffectiveCommission(item);
        acc.totalKw += Number(item.total_kw) || 0;
        acc.count += 1;

        if (
          item.commission === null ||
          item.commission === undefined ||
          item.commission === ""
        ) {
          acc.unassigned += 1;
        }

        return acc;
      },
      { totalAmount: 0, totalKw: 0, count: 0, unassigned: 0 },
    );
  }, [scopedItems]);

  const assignedCount = summary.count - summary.unassigned;
  const assignedPercent = summary.count
    ? (assignedCount / summary.count) * 100
    : 0;
  const selectedLabel =
    selectedFabricator === "all" ? "All Fabricators" : selectedFabricator;

  const statusLabel =
    statusFilter === "all"
      ? "All"
      : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1);
  const recordScope = statusFilter === "all" ? "total" : statusFilter;
  const amountTitle =
    statusFilter === "pending"
      ? "Total Pending Amount"
      : statusFilter === "paid"
        ? "Total Paid Amount"
        : "Total Commission Amount";
  const capacityTitle =
    statusFilter === "all" ? "Total Capacity" : `${statusLabel} Capacity`;
  const amountColumnTitle =
    statusFilter === "pending"
      ? "Pending Amount"
      : statusFilter === "paid"
        ? "Paid Amount"
        : "Commission Amount";
  const queueTitle =
    statusFilter === "all"
      ? "Full Commission Queue"
      : `${statusLabel} Commission Queue`;
  const countBadge = statusFilter === "all" ? "Total" : statusLabel;
  const countBadgeClass =
    statusFilter === "paid"
      ? "bg-emerald-50 border-emerald-100 text-emerald-600"
      : statusFilter === "all"
        ? "bg-blue-50 border-blue-100 text-[#1a5695]"
        : "bg-amber-50 border-amber-100 text-amber-600";
  const emptyTitle =
    statusFilter === "all"
      ? "No commissions found"
      : `No ${statusFilter} commissions`;
  const emptyDescription =
    statusFilter === "pending"
      ? "Everything is settled for fabricators right now."
      : statusFilter === "paid"
        ? "No fabricator commissions have been marked as paid yet."
        : "There are no fabricator commission records yet.";

  const clearFilters = () => {
    setSelectedFabricator("all");
    setSearchQuery("");
  };

  const hasActiveFilters =
    selectedFabricator !== "all" || searchQuery.trim() !== "";

  const handleOpenModal = (item) => {
    setActiveItem(item);

    const totalKw = Number(item.total_kw) || 0;
    const assigned = hasAssignedCommission(item);
    const baseRate = Number(item.commission_per_kw) || 0;
    const totalAmount = assigned ? Number(item.commission) : baseRate * totalKw;

    // If a commission amount already exists, derive the rate from it so the
    // modal always opens with rate and amount in sync.
    setRateValue(toInputValue(assigned ? getEffectiveRate(item) : baseRate));
    setCommissionValue(toInputValue(totalAmount));
    setStatus(item.status || "pending");
    setIsModalOpen(true);
  };

  const handleRateChange = (e) => {
    const nextRate = e.target.value;
    const totalKw = Number(activeItem?.total_kw) || 0;
    const numericRate = parseFloat(nextRate);

    setRateValue(nextRate);
    setCommissionValue(
      Number.isNaN(numericRate) ? "" : toInputValue(numericRate * totalKw),
    );
  };

  const handleAmountChange = (e) => {
    const nextAmount = e.target.value;
    const totalKw = Number(activeItem?.total_kw) || 0;
    const numericAmount = parseFloat(nextAmount);

    setCommissionValue(nextAmount);
    setRateValue(
      Number.isNaN(numericAmount) || totalKw <= 0
        ? ""
        : toInputValue(numericAmount / totalKw),
    );
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    setBtnLoading(true);
    try {
      const res = await axios.put(
        `/api/wiring/updateFabricatorCommission/${activeItem.id}`,
        {
          commission: commissionValue,
          commission_per_kw: rateValue === "" ? 0 : Number(rateValue),
          status: status,
        },
        { withCredentials: true },
      );

      if (res.status === 200) {
        toast.success("Commission updated");
        setIsModalOpen(false);
        getCommissionData();
      }
    } catch {
      toast.error("Update failed");
    } finally {
      setBtnLoading(false);
    }
  };

  const exportConfig = {
    items: filteredItems,
    title: "Fabricator Commission Report",
    entityLabel: "Fabricator",
    entityKey: "fabricator_name",
    statusLabel,
    scopeLabel: selectedLabel,
    filename: `Fabricator_Commissions_${statusFilter}_${new Date()
      .toISOString()
      .slice(0, 10)}`,
    getAmount: getEffectiveCommission,
    getRate: getEffectiveRate,
  };

  const handleExportPdf = () => {
    if (!filteredItems.length) {
      toast.error("No data available to export");
      return;
    }

    exportCommissionPdf(exportConfig);
  };

  const handleExportExcel = async () => {
    if (!filteredItems.length) {
      toast.error("No data available to export");
      return;
    }

    try {
      await exportCommissionExcel(exportConfig);
    } catch {
      toast.error("Failed to export Excel");
    }
  };

  return (
    <div className="crm-shell min-h-screen bg-slate-50 flex">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activePage="Commissions"
      />

      <div className="crm-workspace flex-1 lg:ml-64 flex flex-col min-w-0">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main className="crm-main p-4 lg:p-8">
          {/* HEADER */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 mb-7">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 text-[#1a5695] rounded-full text-[10px] font-black uppercase tracking-[0.18em] mb-3">
                <Users size={12} /> Payout Control Center
              </div>
              <h1 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight uppercase">
                Fabricator{" "}
                <span className="text-[#1a5695]">Commissions</span>
              </h1>
              <p className="text-sm text-slate-500 font-medium mt-1.5">
                Review payouts, assign amounts and settle fabricator
                commissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start xl:self-auto">
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={tableLoading || filteredItems.length === 0}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-black uppercase tracking-wider shadow-sm hover:bg-rose-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileDown size={16} /> Download PDF
              </button>
              <button
                type="button"
                onClick={handleExportExcel}
                disabled={tableLoading || filteredItems.length === 0}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 text-[10px] font-black uppercase tracking-wider shadow-sm hover:bg-emerald-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileSpreadsheet size={16} /> Excel
              </button>

              <button
                onClick={() => navigate("/allfabcommissions")}
                className="group inline-flex items-center gap-3 bg-white border border-slate-200 rounded-2xl pl-5 pr-2 py-2 shadow-sm hover:border-[#1a5695]/30 hover:shadow-md transition-all"
              >
                <span className="text-left">
                  <span className="block text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                    History
                  </span>
                  <span className="block text-[11px] font-black uppercase tracking-wide text-slate-700">
                    All Commissions
                  </span>
                </span>
                <span className="w-9 h-9 rounded-xl bg-slate-50 text-slate-400 group-hover:bg-[#1a5695] group-hover:text-white flex items-center justify-center transition-all">
                  <ChevronRight size={16} />
                </span>
              </button>
            </div>
          </div>

          {/* SUMMARY */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
            <div className="relative overflow-hidden md:col-span-2 rounded-[32px] bg-gradient-to-br from-[#1a5695] via-[#1d5f9f] to-[#0f3c6b] p-6 text-white shadow-xl shadow-blue-900/15">
              <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute right-12 bottom-0 h-24 w-24 rounded-full bg-cyan-300/10 blur-xl" />

              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-[0.24em] text-blue-100/80">
                    {amountTitle}
                  </p>
                  <h2 className="text-4xl lg:text-5xl font-black tracking-tight mt-3">
                    {formatCurrency(summary.totalAmount)}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/10 text-[10px] font-bold uppercase tracking-wider">
                      <User size={12} /> {selectedLabel}
                    </span>
                    <span className="text-[10px] font-bold text-blue-100/70 uppercase tracking-wider">
                      {summary.count} {recordScope} record
                      {summary.count === 1 ? "" : "s"}
                    </span>
                  </div>
                  {summary.unassigned > 0 && (
                    <p className="text-[9px] font-bold uppercase tracking-wider text-blue-100/60 mt-2">
                      Includes estimated amounts for {summary.unassigned}{" "}
                      unassigned record{summary.unassigned === 1 ? "" : "s"}
                    </p>
                  )}
                </div>

                <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/10 flex items-center justify-center shrink-0">
                  <IndianRupee size={26} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                    {statusLabel} Records
                  </p>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-2">
                    {summary.count}
                  </h2>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <Clock size={20} />
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                    <span
                      className="block h-full rounded-full bg-amber-400 transition-all duration-500"
                      style={{ width: `${assignedPercent}%` }}
                    />
                  </span>
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                    {assignedCount} assigned
                  </span>
                </div>
                <p className="text-[10px] font-semibold text-slate-400 mt-2">
                  {summary.unassigned} record
                  {summary.unassigned === 1 ? "" : "s"} still need an amount
                </p>
              </div>
            </div>

            <div className="bg-white rounded-[32px] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                    {capacityTitle}
                  </p>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-2">
                    {formatNumber(summary.totalKw)}{" "}
                    <span className="text-sm font-black text-slate-400">
                      kW
                    </span>
                  </h2>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-violet-50 border border-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                  <Zap size={20} />
                </div>
              </div>

              <p className="text-[10px] font-semibold text-slate-400 mt-5">
                Across {summary.count} {recordScope} installation
                {summary.count === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          {/* FILTERS */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 mb-6 shadow-sm">
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="relative w-full lg:w-52">
                <Filter
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full appearance-none pl-11 pr-10 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold text-slate-700 focus:bg-white focus:border-[#1a5695] transition-all cursor-pointer"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  size={16}
                />
              </div>

              <div className="relative w-full lg:w-72">
                <User
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={17}
                />
                <select
                  value={selectedFabricator}
                  onChange={(e) => setSelectedFabricator(e.target.value)}
                  className="w-full appearance-none pl-11 pr-10 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold text-slate-700 focus:bg-white focus:border-[#1a5695] transition-all cursor-pointer"
                >
                  <option value="all">All Fabricators</option>
                  {fabricatorOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  size={16}
                />
              </div>

              <div className="relative flex-1">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-11 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold focus:bg-white focus:border-[#1a5695] transition-all"
                  placeholder="Search customer, fabricator, mobile..."
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-black uppercase tracking-wider hover:bg-rose-100 transition-all"
                >
                  <X size={14} /> Reset
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 mt-3 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <Filter size={12} />
              Showing
              <span className="text-[#1a5695]">{filteredItems.length}</span>
              of <span>{scopedItems.length}</span> {recordScope} record
              {scopedItems.length === 1 ? "" : "s"}
              {selectedFabricator !== "all" && (
                <>
                  for <span className="text-slate-600">{selectedFabricator}</span>
                </>
              )}
            </div>
          </div>

          {/* TABLE */}
          <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm">
            <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
                  {queueTitle}
                </h2>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                  Select a record to assign or update its fabricator payout.
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-wider ${countBadgeClass}`}
              >
                <Clock size={12} /> {filteredItems.length} {countBadge}
              </span>
            </div>

            {tableLoading ? (
              <div className="flex flex-col items-center justify-center py-28">
                <Loader2 className="animate-spin text-[#1a5695]" size={32} />
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mt-4">
                  Loading commissions
                </p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
                <div className="w-14 h-14 rounded-3xl bg-slate-50 border border-slate-100 text-slate-300 flex items-center justify-center mb-4">
                  <Inbox size={26} />
                </div>
                <p className="text-sm font-black uppercase tracking-wider text-slate-500">
                  {emptyTitle}
                </p>
                <p className="text-xs text-slate-400 font-medium mt-1 max-w-sm">
                  {hasActiveFilters
                    ? "No records match the selected fabricator or search."
                    : emptyDescription}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1a5695] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#15467a] transition-all"
                  >
                    <X size={14} /> Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-separate border-spacing-0">
                  <thead className="bg-slate-50/60">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                        Customer
                      </th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                        Fabricator
                      </th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center border-b border-slate-100">
                        System
                      </th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                        Rate / kW
                      </th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                        {amountColumnTitle}
                      </th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right border-b border-slate-100">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredItems.map((item) => {
                      const amount = getEffectiveCommission(item);
                      const isAssigned = hasAssignedCommission(item);
                      const isPaid =
                        String(item.status || "pending").toLowerCase() ===
                        "paid";

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 text-[#1a5695] flex items-center justify-center text-[11px] font-black shrink-0">
                                {getInitials(item.customer_name)}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-800 text-sm uppercase truncate">
                                  {item.customer_name}
                                </div>
                                <div className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                  {item.mobile || "No mobile"}
                                </div>
                                <span
                                  className={`mt-1.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                                    isPaid
                                      ? "border-emerald-100 bg-emerald-50 text-emerald-600"
                                      : "border-amber-100 bg-amber-50 text-amber-600"
                                  }`}
                                >
                                  {isPaid ? (
                                    <CheckCircle2 size={10} />
                                  ) : (
                                    <Clock size={10} />
                                  )}
                                  {isPaid ? "Paid" : "Pending"}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-wider">
                              <User size={12} className="text-slate-400" />
                              {item.fabricator_name || "Unassigned"}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-center">
                            <span className="inline-flex items-center gap-1 font-black text-slate-700 text-xs">
                              <Zap size={12} className="text-amber-500" />
                              {formatNumber(item.total_kw)} KW
                            </span>
                            <div className="text-[9px] uppercase text-slate-400 font-bold mt-0.5">
                              {item.type || "—"}
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-600 text-sm">
                              {formatCurrency(getEffectiveRate(item))}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="text-[#1a5695] font-black text-sm">
                              {formatCurrency(amount)}
                            </div>
                            <div
                              className={`text-[9px] font-black uppercase tracking-wider mt-0.5 ${
                                isAssigned
                                  ? "text-emerald-500"
                                  : "text-amber-500"
                              }`}
                            >
                              {isAssigned ? "Assigned" : "Auto estimate"}
                            </div>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleOpenModal(item)}
                              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-sm border ${
                                isAssigned
                                  ? "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                                  : "bg-[#1a5695] text-white border-[#1a5695] hover:bg-[#15467a]"
                              }`}
                            >
                              {isAssigned ? (
                                <Edit3 size={14} />
                              ) : (
                                <Calculator size={14} />
                              )}
                              {isAssigned ? "Update" : "Assign"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => !btnLoading && setIsModalOpen(false)}
          />
          <div className="relative bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-gradient-to-br from-[#1a5695] to-[#0f3c6b] px-7 py-6 text-white flex justify-between items-start gap-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.24em] text-blue-100/70">
                  Fabricator Payout
                </p>
                <h2 className="text-xl font-black uppercase tracking-tight mt-1">
                  Set Commission
                </h2>
                <p className="text-[11px] font-bold text-white/70 mt-1">
                  {activeItem?.customer_name}
                  {activeItem?.fabricator_name
                    ? ` · ${activeItem.fabricator_name}`
                    : ""}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-7">
              <div className="bg-gradient-to-br from-blue-50 to-slate-50 p-4 rounded-2xl mb-6 border border-blue-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                  Calculation Preview
                </p>
                <div className="flex justify-between items-center gap-4">
                  <span className="text-xs font-bold text-slate-600">
                    {formatNumber(activeItem?.total_kw)} KW × ₹
                    {formatNumber(rateValue)}
                  </span>
                  <span className="text-base font-black text-[#1a5695]">
                    {formatCurrency(commissionValue)}
                  </span>
                </div>
                <p className="text-[9px] font-bold text-slate-400 mt-2">
                  Edit the rate to update the total, or edit the total to
                  recalculate the rate.
                </p>
              </div>

              <form onSubmit={handleUpdate} className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                    Commission Rate (₹ / kW)
                  </label>
                  <div className="relative">
                    <IndianRupee
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      size={16}
                    />
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={rateValue}
                      onChange={handleRateChange}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-16 py-3.5 text-sm font-bold outline-none focus:bg-white focus:border-[#1a5695] transition-all"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-wider text-slate-400">
                      / kW
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                    Total Commission Amount (Manual Edit Allowed)
                  </label>
                  <div className="relative">
                    <IndianRupee
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      size={16}
                    />
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={commissionValue}
                      onChange={handleAmountChange}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold outline-none focus:bg-white focus:border-[#1a5695] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3.5 text-sm font-bold outline-none focus:bg-white focus:border-[#1a5695] transition-all cursor-pointer"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={btnLoading}
                  className="w-full py-4 bg-[#1a5695] text-white rounded-2xl font-black uppercase text-[11px] tracking-widest shadow-lg hover:bg-[#15467a] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {btnLoading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      <Save size={18} /> Update Commission
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FabricatorCommission;

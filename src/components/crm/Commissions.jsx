import React, { useEffect, useMemo, useState } from "react";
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
  IndianRupee,
  User,
  Phone,
  Inbox,
  Filter,
} from "lucide-react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import SearchableSelect from "../ui/SearchableSelect";
import { toast } from "react-toastify";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const getEffectiveCommission = (item) => {
  const assigned = item?.commission;

  if (
    assigned !== null &&
    assigned !== undefined &&
    assigned !== "" &&
    !Number.isNaN(Number(assigned))
  ) {
    return Number(assigned);
  }

  return (Number(item?.total_kw) || 0) * (Number(item?.commission_per_kw) || 0);
};

const hasAssignedCommission = (item) =>
  item?.commission !== null &&
  item?.commission !== undefined &&
  item?.commission !== "" &&
  !Number.isNaN(Number(item?.commission));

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

const Commission = () => {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tableLoading, setTableLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSource, setSelectedSource] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);

  const [leads, setLeads] = useState([]);
  const [activeItem, setActiveItem] = useState(null);

  // Form State
  const [commissionValue, setCommissionValue] = useState("");
  const [status, setStatus] = useState("pending");

  const getCommissionData = async () => {
    setTableLoading(true);
    try {
      const res = await axios.get(`/api/wiring/getPendingCommissions`, {
        withCredentials: true,
      });
      if (res.status === 200) setLeads(res.data.data);
    } catch {
      toast.error("Failed to load records");
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    getCommissionData();
  }, []);

  const sourceCounts = useMemo(() => {
    const counts = new Map();

    leads.forEach((item) => {
      if (!item.source_name) return;
      counts.set(item.source_name, (counts.get(item.source_name) || 0) + 1);
    });

    return counts;
  }, [leads]);

  const sourceOptions = useMemo(
    () =>
      Array.from(sourceCounts.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ value: name, label: name, count })),
    [sourceCounts],
  );

  useEffect(() => {
    if (
      selectedSource !== "all" &&
      !sourceOptions.some((option) => option.value === selectedSource)
    ) {
      setSelectedSource("all");
    }
  }, [sourceOptions, selectedSource]);

  const scopedItems = useMemo(() => {
    if (selectedSource === "all") return leads;
    return leads.filter((item) => item.source_name === selectedSource);
  }, [leads, selectedSource]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return scopedItems;

    return scopedItems.filter((item) =>
      [item.customer_name, item.source_name, item.mobile, item.type]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [scopedItems, searchQuery]);

  const summary = useMemo(
    () =>
      filteredItems.reduce(
        (acc, item) => {
          acc.totalAmount += getEffectiveCommission(item);
          acc.totalKw += Number(item.total_kw) || 0;
          return acc;
        },
        { totalAmount: 0, totalKw: 0 },
      ),
    [filteredItems],
  );

  const clearFilters = () => {
    setSelectedSource("all");
    setSearchQuery("");
  };

  const hasActiveFilters =
    selectedSource !== "all" || searchQuery.trim() !== "";

  const handleOpenModal = (item) => {
    setActiveItem(item);

    // Auto-calculation logic: commission_per_kw * total_kw
    const calculated =
      parseFloat(item.commission_per_kw || 0) * parseFloat(item.total_kw || 0);

    // If a commission already exists in DB, use that, otherwise use calculated
    setCommissionValue(
      hasAssignedCommission(item)
        ? item.commission
        : calculated.toFixed(2),
    );
    setStatus(item.status || "pending");
    setIsModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    setBtnLoading(true);
    try {
      const res = await axios.put(
        `/api/wiring/updateCommission/${activeItem.id}`,
        {
          commission: commissionValue,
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

  const previewAmount = activeItem
    ? (Number(activeItem.total_kw) || 0) *
      (Number(activeItem.commission_per_kw) || 0)
    : 0;

  return (
    <div className="crm-shell min-h-screen bg-[#f8fafc] flex font-sans text-slate-900">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activePage="Commissions"
      />

      <div className="crm-workspace flex-1 lg:ml-64 flex flex-col min-w-0">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main className="crm-main p-4 lg:p-10 max-w-[1600px] mx-auto w-full">
          {/* HEADER */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-100 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-[0.18em] mb-3">
                <Clock size={12} /> Pending Payout Queue
              </div>
              <h1 className="text-3xl lg:text-4xl font-black tracking-tight uppercase text-slate-900">
                Commission <span className="text-[#1a5695]">Management</span>
              </h1>
              <p className="mt-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                {filteredItems.length} pending record
                {filteredItems.length === 1 ? "" : "s"} •{" "}
                {formatNumber(summary.totalKw)} kW •{" "}
                {formatCurrency(summary.totalAmount)} estimated payout
              </p>
            </div>

            <button
              onClick={() => navigate("/allcommissions")}
              className="group inline-flex items-center gap-3 self-start md:self-auto bg-white border border-slate-200 rounded-2xl pl-5 pr-2 py-2 shadow-sm hover:border-[#1a5695]/30 hover:shadow-md transition-all"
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

          {/* CONTROLS */}
          <div className="flex flex-col lg:flex-row gap-4 mb-5">
            <SearchableSelect
              className="w-full lg:w-80"
              options={sourceOptions}
              value={selectedSource}
              onChange={setSelectedSource}
              allLabel="All Sources"
              placeholder="Filter by source..."
              searchPlaceholder="Search sources..."
              icon={User}
            />

            <div className="relative flex-1">
              <Search
                className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300"
                size={20}
              />
              <input
                type="text"
                placeholder="SEARCH BY CUSTOMER, SOURCE OR MOBILE..."
                className="w-full pl-16 pr-12 py-4.5 bg-white border border-slate-200 rounded-[24px] outline-none text-[11px] font-bold uppercase tracking-widest focus:border-[#1a5695] transition-all shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-[24px] bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-black uppercase tracking-wider hover:bg-rose-100 transition-all"
              >
                <X size={14} /> Reset
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mb-8 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <Filter size={12} />
            Showing
            <span className="text-[#1a5695]">{filteredItems.length}</span>
            of <span>{scopedItems.length}</span> pending records
            {selectedSource !== "all" && (
              <>
                for <span className="text-slate-600">{selectedSource}</span>
              </>
            )}
          </div>

          {/* LIST GRID */}
          {tableLoading ? (
            <div className="py-40 flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 text-[#1a5695] animate-spin" />
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                Fetching commission records...
              </span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="bg-white rounded-[40px] border border-slate-200 py-24 px-6 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-3xl bg-slate-50 border border-slate-100 text-slate-300 flex items-center justify-center mb-4">
                <Inbox size={26} />
              </div>
              <p className="text-sm font-black uppercase tracking-wider text-slate-500">
                No pending commissions
              </p>
              <p className="text-xs text-slate-400 font-medium mt-1 max-w-sm">
                {hasActiveFilters
                  ? "No records match the selected source or search."
                  : "Everything is settled for sources right now."}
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
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredItems.map((c) => {
                const amount = getEffectiveCommission(c);
                const isAssigned = hasAssignedCommission(c);
                const statusValue = (c.status || "pending").toLowerCase();

                return (
                  <div
                    key={c.id}
                    className="bg-white rounded-[40px] border border-slate-200 p-8 hover:shadow-2xl hover:border-[#1a5695]/40 transition-all group flex flex-col"
                  >
                    <div className="flex justify-between items-start mb-8">
                      <div className="p-4 bg-slate-50 rounded-2xl text-[#1a5695] group-hover:bg-[#1a5695] group-hover:text-white transition-all shadow-inner">
                        <IndianRupee size={24} />
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">
                          ID: {c.id}
                        </span>
                        <div
                          className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-tighter border ${
                            statusValue === "paid"
                              ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                              : "bg-amber-50 text-amber-600 border-amber-100"
                          }`}
                        >
                          {statusValue}
                        </div>
                      </div>
                    </div>

                    <h3
                      onClick={() => {
                        navigate("/master", {
                          state: {
                            customerId: c.customer_id,
                            leadId: c.lead_id,
                          },
                        });
                      }}
                      className="text-2xl font-black text-slate-800 uppercase mb-2 line-clamp-1 cursor-pointer"
                    >
                      {c.customer_name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 mb-8">
                      <div className="flex items-center gap-1.5 bg-blue-50 px-3 py-1 rounded-lg">
                        <Zap
                          size={14}
                          className="text-[#1a5695]"
                          fill="#1a5695"
                        />
                        <span className="text-[10px] font-black text-[#1a5695] uppercase tracking-widest">
                          {formatNumber(c.total_kw)} KW
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        ₹{formatNumber(c.commission_per_kw)}/KW
                      </span>
                      {c.type && (
                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                          • {c.type}
                        </span>
                      )}
                    </div>

                    <div className="space-y-4 pt-6 border-t border-slate-50">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-4 text-slate-400 min-w-0">
                          <User size={16} className="shrink-0" />
                          <span className="text-[11px] font-bold text-slate-700 uppercase truncate">
                            {c.source_name || "Direct"}
                          </span>
                        </div>
                        <span className="text-[9px] font-black text-slate-300 uppercase shrink-0">
                          Source
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-4 text-slate-400 min-w-0">
                          <Phone size={16} className="shrink-0" />
                          <span className="text-[11px] font-bold text-slate-700 uppercase truncate">
                            {c.mobile || "No mobile"}
                          </span>
                        </div>
                        <span className="text-[9px] font-black text-slate-300 uppercase shrink-0">
                          Mobile
                        </span>
                      </div>
                    </div>

                    <div className="mt-auto pt-8">
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center gap-3">
                        <div className="min-w-0">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                            Total Payout
                          </p>
                          <p className="text-lg font-black text-[#1a5695] truncate">
                            {formatCurrency(amount)}
                          </p>
                          <p
                            className={`text-[8px] font-black uppercase tracking-widest ${
                              isAssigned
                                ? "text-emerald-500"
                                : "text-amber-500"
                            }`}
                          >
                            {isAssigned ? "Assigned" : "Auto estimate"}
                          </p>
                        </div>
                        <button
                          onClick={() => handleOpenModal(c)}
                          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md shrink-0 ${
                            isAssigned
                              ? "bg-white text-slate-500 border border-slate-200 hover:text-[#1a5695]"
                              : "bg-[#1a5695] text-white hover:bg-[#15467a]"
                          }`}
                        >
                          {isAssigned ? (
                            <Edit3 size={15} />
                          ) : (
                            <Calculator size={15} />
                          )}
                          {isAssigned ? "Edit" : "Assign"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => !btnLoading && setIsModalOpen(false)}
          />
          <div className="relative bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-8">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-2">
                <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">
                  Set Commission
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X size={20} />
                </button>
              </div>

              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">
                {activeItem?.customer_name} • {activeItem?.source_name || "Direct"}{" "}
                Source
              </p>

              <div className="bg-slate-50 p-4 rounded-2xl mb-6 border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  Calculation Preview
                </p>
                <div className="flex justify-between items-center gap-3">
                  <span className="text-xs font-bold text-slate-600">
                    {formatNumber(activeItem?.total_kw)} KW × ₹
                    {formatNumber(activeItem?.commission_per_kw)}
                  </span>
                  <span className="text-sm font-black text-[#1a5695]">
                    {formatCurrency(previewAmount)}
                  </span>
                </div>
              </div>

              <form onSubmit={handleUpdate} className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                    Commission Amount (Manual Edit Allowed)
                  </label>
                  <div className="relative">
                    <IndianRupee
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      size={16}
                    />
                    <input
                      type="number"
                      step="any"
                      value={commissionValue}
                      onChange={(e) => setCommissionValue(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold outline-none focus:border-[#1a5695] transition-all"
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
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3.5 text-sm font-bold outline-none"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={btnLoading}
                  className="w-full py-4 bg-[#1a5695] text-white rounded-2xl font-black uppercase text-[11px] tracking-widest shadow-lg hover:bg-[#15467a] transition-all flex items-center justify-center gap-2"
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

export default Commission;


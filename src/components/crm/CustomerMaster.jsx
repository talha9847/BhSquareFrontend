import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  User,
  CheckCircle2,
  Clock,
  Calendar,
  FileText,
  Settings,
  Eye,
  Activity,
  Landmark,
  Truck,
  Hammer,
  Box,
  Zap,
  Ruler,
  IndianRupee,
  Edit3,
  X,
  ArrowUpWideNarrow,
  BadgeCheck,
} from "lucide-react";

import axios from "axios";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

// --- SHARED UI COMPONENTS ---
let docId = 0;
let customerName = 0;
let contactNumber = "";
const ModuleCard = ({
  title,
  icon,
  children,
  accentColor = "text-[#1a5695]",
  headerAction,
}) => (
  <div className="bg-white rounded-[40px] p-10 border border-slate-200 shadow-sm relative transition-all hover:shadow-md animate-in fade-in slide-in-from-bottom-2 duration-500">
    <div className="flex flex-wrap justify-between items-center gap-4 mb-10">
      <h3
        className={`text-[11px] font-black ${accentColor} uppercase tracking-[0.2em] flex items-center gap-3`}
      >
        {icon} {title}
      </h3>

      {headerAction && <div>{headerAction}</div>}
    </div>

    {children}
  </div>
);

const DataField = ({ label, value, isFull = false }) => (
  <div
    className={`${isFull ? "col-span-full" : "col-span-1"} py-3 border-b border-slate-100 hover:bg-slate-50/50 transition-colors px-2 rounded-lg`}
  >
    <div className="flex items-center gap-2 mb-1">
      {/* Small accent dot for a "Live Data" feel */}
      <div className="w-1 h-1 rounded-full bg-[#1a5695]/40" />
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
        {label}
      </p>
    </div>
    <p className="text-[15px] font-semibold text-slate-800 ml-3">
      {value || (
        <span className="text-slate-300 font-normal">Not specified</span>
      )}
    </p>
  </div>
);
const NameChangeModule = ({ customerId }) => {
  const [nameChangeDocs, setNameChangeDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchNameChange = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `/api/namechange/getNameChangeDocs/${customerId}`,
          { withCredentials: true },
        );
        if (res.status === 200) {
          setNameChangeDocs(res.data.data || []);
        }
      } catch (err) {
      } finally {
        setLoading(false);
      }
    };

    if (customerId) fetchNameChange();
  }, [customerId]);

  if (!loading && nameChangeDocs.length === 0) return null;

  return (
    <ModuleCard
      title="Name Change Documentation"
      icon={<User size={18} />}
      accentColor="text-rose-600"
    >
      <div className="space-y-5">
        {/* Action Button */}
        <div className="flex justify-end">
          <button
            onClick={() => {
              navigate("/namechange", {
                state: {
                  customerId,
                  customerName,
                  contactNumber,
                },
              });
            }}
            className="group inline-flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-rose-600 transition-all duration-200 hover:bg-rose-600 hover:text-white hover:shadow-lg hover:shadow-rose-100 active:scale-95"
          >
            <span>Go to Name Change</span>
            <ArrowUpWideNarrow
              size={15}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </button>
        </div>

        {/* Documents */}
        {loading ? (
          <div className="space-y-3">
            <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
            <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
          </div>
        ) : nameChangeDocs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
              <FileText size={20} className="text-slate-300" />
            </div>
            <p className="text-xs font-black uppercase tracking-wider text-slate-500">
              No documents available
            </p>
            <p className="mt-1 text-[10px] font-medium text-slate-400">
              Name change documents will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {nameChangeDocs.map((doc) => (
              <a
                key={doc.id}
                href={doc.document_url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-100 hover:bg-rose-50/40 hover:shadow-md"
              >
                {/* Left */}
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500 transition-all duration-200 group-hover:bg-rose-100 group-hover:scale-105">
                    <FileText size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-black uppercase tracking-wider text-slate-800">
                      {doc.document_name}
                    </p>

                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-rose-400" />
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        Identity Verification
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right */}
                <div className="ml-4 flex shrink-0 items-center gap-2">
                  <span className="hidden text-[9px] font-black uppercase tracking-widest text-rose-600 transition-all duration-200 sm:block sm:opacity-0 sm:translate-x-1 sm:group-hover:translate-x-0 sm:group-hover:opacity-100">
                    View
                  </span>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-slate-400 transition-all duration-200 group-hover:bg-white group-hover:text-rose-600 group-hover:shadow-sm">
                    <Eye size={17} />
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </ModuleCard>
  );
};
// --- FEATURE MODULES ---

const LoanModule = ({ customerId }) => {
  const [loan, setLoan] = useState(null);
  const fetchLoan = async () => {
    try {
      const res = await axios.get(`/api/loan/fetchCustomerLoan/${customerId}`, {
        withCredentials: true,
      });
      if (res.status === 200) setLoan(res.data.data);
    } catch (err) {}
  };
  useEffect(() => {
    if (customerId) fetchLoan();
  }, [customerId]);

  if (!loan) return null;

  return (
    <ModuleCard
      title="Finance & Loan Registry"
      icon={<Landmark size={18} />}
      accentColor="text-indigo-600"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 mb-10">
        <DataField label="Bank Name" value={loan.bank_name || "—"} />

        <div className="flex flex-col">
          <p className="text-[9px] font-black uppercase tracking-[0.15em] mb-2 text-slate-400">
            Application Status
          </p>
          <span
            className={`self-start px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
              loan.is_applied
                ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            {loan.is_applied ? "Applied" : "Not Applied"}
          </span>
        </div>

        <DataField
          label="Estimated Amount"
          value={
            loan.estimated != null
              ? `₹${Number(loan.estimated).toLocaleString("en-IN")}`
              : "—"
          }
        />

        <DataField
          label="Sanctioned Amount"
          value={
            loan.loan_amount != null
              ? `₹${Number(loan.loan_amount).toLocaleString("en-IN")}`
              : "—"
          }
        />

        <DataField
          label="Interest Rate"
          value={loan.interest_rate != null ? `${loan.interest_rate}%` : "—"}
        />

        <div className="flex flex-col sm:col-span-2">
          <p className="text-[9px] font-black uppercase tracking-[0.15em] mb-2 text-slate-400">
            Bank Remarks
          </p>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <p className="text-sm font-medium text-slate-700 leading-relaxed whitespace-pre-wrap">
              {loan.bank_remarks || "No bank remarks available"}
            </p>
          </div>
        </div>
      </div>

      {loan.documents?.length > 0 && (
        <div className="pt-8 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {loan.documents.map((doc) => (
            <a
              key={doc.id}
              href={doc.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <FileText
                    size={18}
                    className="text-slate-400 group-hover:text-indigo-600"
                  />
                </div>
                <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">
                  {doc.doc_name}
                </p>
              </div>
              <Eye
                size={16}
                className="text-slate-300 group-hover:text-indigo-600"
              />
            </a>
          ))}
        </div>
      )}
    </ModuleCard>
  );
};

const TechnicalModule = ({ customerId, onTechLoaded }) => {
  const [tech, setTech] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchTech = async () => {
      try {
        const res = await axios.get(
          `/api/docs/fetchCustomerDocuments/${customerId}`,
          { withCredentials: true },
        );
        if (res.status === 200) {
          setTech(res.data.data);
          onTechLoaded?.(res.data.data?.cs_no || "");
          console.log(res.data.data);
          docId = res.data.data.document_id;
          console.log(docId);
        }
      } catch (err) {}
    };
    if (customerId) fetchTech();
  }, [customerId, onTechLoaded]);

  if (!tech) return null;

  return (
    <>
      <ModuleCard
        title="Technical Registry"
        icon={<Settings size={18} />}
        accentColor="text-emerald-600"
      >
        <div className="space-y-5">
          {/* Navigate Button */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                navigate("/documentcollection", {
                  state: {
                    customerId,
                  },
                });
              }}
              className="group inline-flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-emerald-600 transition-all duration-200 hover:bg-emerald-600 hover:text-white hover:shadow-lg hover:shadow-emerald-100 active:scale-95"
            >
              <span>Go to Technical Registry</span>
              <ArrowUpWideNarrow
                size={15}
                className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </button>
          </div>

          {/* Technical Data */}
          <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
            <DataField label="Consumer Number" value={tech.consumer_number} />
            <DataField label="Sub-Division" value={tech.sub_division} />
            <DataField label="GPS Coordinates" value={tech.geo_coordinate} />
          </div>
        </div>
      </ModuleCard>

      {tech.files?.length > 0 && (
        <div className="rounded-[40px] border border-slate-200 bg-white p-10 shadow-sm">
          <h3 className="mb-10 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.2em] text-amber-600">
            <FileText size={18} />
            Master Vault
          </h3>

          <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
            {tech.files.map((file) => (
              <a
                key={file.id}
                href={file.file_url}
                target="_blank"
                rel="noreferrer"
                className="group relative flex flex-col rounded-[32px] border-2 border-transparent bg-slate-50 p-6 shadow-sm transition-all hover:border-[#1a5695] hover:bg-white"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm transition-transform group-hover:scale-110">
                  <FileText
                    className="text-slate-400 group-hover:text-[#1a5695]"
                    size={24}
                  />
                </div>

                <span className="mb-1 truncate text-[10px] font-black uppercase tracking-tight text-slate-800">
                  {file.file_name}
                </span>

                <div className="absolute right-4 top-4 opacity-0 transition-opacity group-hover:opacity-100">
                  <Eye size={16} className="text-[#1a5695]" />
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

const KitModule = ({ customerId }) => {
  const [kitData, setKitData] = useState(null);

  useEffect(() => {
    const fetchKit = async () => {
      try {
        const res = await axios.get(
          `/api/kitready/fetchKitItemsbyCustomer/${customerId}`,
          { withCredentials: true },
        );
        if (res.status === 200) setKitData(res.data.data);
      } catch (err) {}
    };
    if (customerId) fetchKit();
  }, [customerId]);

  if (!kitData) return null;

  const isComplete = kitData.status?.toLowerCase() === "done";

  return (
    <div className="crm-surface bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* HEADER: CLEAN & COMPACT */}
      <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white">
        <div className="flex items-center gap-3">
          <Zap size={18} className="text-[#1a5695]" />
          <h3 className="text-[12px] font-black uppercase tracking-[0.15em] text-slate-800">
            Kit Readiness Report
          </h3>
        </div>
        <div
          className={`flex items-center gap-2 px-3 py-1 rounded-md border text-[9px] font-black uppercase tracking-widest ${
            isComplete
              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
              : "bg-slate-50 text-slate-600 border-slate-200"
          }`}
        >
          {kitData.status}
        </div>
      </div>

      {/* ITEMS: STRUCTURED MINIMALISM */}
      <div className="divide-y divide-slate-100">
        {kitData.items.map((item) => {
          const itemReady =
            item.status?.toLowerCase() === "allocated" ||
            item.status?.toLowerCase() === "done";

          return (
            <div
              key={item.id}
              className="px-8 py-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors"
            >
              <div className="flex items-center gap-6">
                {/* STATUS INDICATOR */}
                <div
                  className={`w-2 h-2 rounded-full ${itemReady ? "bg-emerald-500" : "bg-slate-300"}`}
                />

                <div>
                  <p className="text-[13px] font-bold text-slate-900 uppercase tracking-tight">
                    {item.item_name}
                  </p>
                  <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
                    Component Registry #{item.id}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-12">
                {/* QUANTITY SECTION */}
                <div className="text-right">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">
                    Quantity
                  </p>
                  <p className="text-lg font-black text-slate-900 tabular-nums">
                    {item.qty}
                  </p>
                </div>

                {/* STATUS BADGE */}
                <div className="w-24 text-right">
                  <span
                    className={`text-[10px] font-black uppercase tracking-tighter ${
                      itemReady ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    {itemReady ? "Verified" : "Pending"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FOOTER: SYSTEM LOG */}
      <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
          BHSquare Inventory System v2.0
        </span>
        <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">
          {new Date().toLocaleDateString("en-IN")}
        </span>
      </div>
    </div>
  );
};

const DispatchModule = ({ customerId }) => {
  const [dispatchData, setDispatchData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDispatch = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `/api/dispatch/getDispatchByCustomerId/${customerId}`,
        { withCredentials: true },
      );
      if (res.status === 200) {
        const result = res.data.data;

        // FIX: If it's a single object, wrap it in []. If it's already an array, use it.
        if (result && !Array.isArray(result)) {
          setDispatchData([result]);
        } else {
          setDispatchData(result || []);
        }
      }
    } catch (error) {
      setDispatchData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (customerId) fetchDispatch();
  }, [customerId]);

  // Use a simple null return if no data exists
  if (!loading && (!dispatchData || dispatchData.length === 0)) return null;

  return (
    <div className="crm-surface bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
      <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white">
        <div className="flex items-center gap-3">
          <Truck size={18} className="text-[#1a5695]" />
          <h3 className="text-[12px] font-black uppercase tracking-[0.15em] text-slate-800">
            Dispatch & Transit Log
          </h3>
        </div>
        <div className="bg-blue-50 text-[#1a5695] border border-blue-100 px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest">
          Active Shipments
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {loading ? (
          <div className="p-10 text-center animate-pulse">
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
              Retrieving Logistics Data...
            </span>
          </div>
        ) : (
          dispatchData.map((item) => (
            <div
              key={item.id}
              className="px-8 py-6 hover:bg-slate-50/50 transition-colors"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Assigned Driver
                  </p>
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-slate-400" />
                    <p className="text-[13px] font-bold text-slate-900 uppercase">
                      {item.driver_name}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Transport Vehicle
                  </p>
                  <div className="flex items-center gap-2">
                    <Truck size={14} className="text-slate-400" />
                    <p className="text-[13px] font-bold text-slate-900 uppercase">
                      {item.car_name}
                    </p>
                  </div>
                </div>

                <div className="md:text-right">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Dispatch Timestamp
                  </p>
                  <div className="flex items-center md:justify-end gap-2 text-slate-900">
                    <Calendar size={14} className="text-slate-400" />
                    <p className="text-[12px] font-black tabular-nums">
                      {new Date(item.date)
                        .toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                        .toUpperCase()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between opacity-60">
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                  Log Entry ID: #{item.id?.toString().padStart(4, "0")}
                </span>
                <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">
                  Confirmed Dispatch
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex justify-center">
        <p className="text-[9px] font-bold text-slate-300 uppercase tracking-[0.25em]">
          BHSquare Operations | Logistics Verification
        </p>
      </div>
    </div>
  );
};
// --- MAIN PAGE COMPONENT ---
const FabricationModule = ({ customerId }) => {
  const [fabData, setFabData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFab = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `/api/dispatch/getFabricationByCustomerId/${customerId}`,
        { withCredentials: true },
      );
      if (res.status === 200) {
        const result = res.data.data;
        if (result && !Array.isArray(result)) {
          setFabData([result]);
        } else {
          setFabData(result || []);
        }
      }
    } catch (error) {
      setFabData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (customerId) fetchFab();
  }, [customerId]);

  if (!loading && (!fabData || fabData.length === 0)) return null;

  return (
    <div className="crm-surface bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
      {/* HEADER */}
      <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white">
        <div className="flex items-center gap-3">
          <Hammer size={18} className="text-[#1a5695]" />
          <h3 className="text-[12px] font-black uppercase tracking-[0.15em] text-slate-800">
            Fabrication Progress
          </h3>
        </div>
        <div className="bg-slate-50 text-slate-500 border border-slate-200 px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest">
          Production Phase
        </div>
      </div>

      {/* FABRICATION ENTRIES */}
      <div className="divide-y divide-slate-100">
        {loading ? (
          <div className="p-10 text-center animate-pulse">
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
              Fetching Fabrication Logs...
            </span>
          </div>
        ) : (
          fabData.map((item) => {
            const isDone =
              item.status?.toLowerCase() === "done" ||
              item.status?.toLowerCase() === "completed";

            return (
              <div
                key={item.id}
                className="px-8 py-7 hover:bg-slate-50/50 transition-colors"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                  {/* COLUMN 1: FABRICATOR INFO */}
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                      Service Partner
                    </p>
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-[#1a5695]" />
                      <p className="text-[14px] font-bold text-slate-900 uppercase">
                        {item.fabricator_name}
                      </p>
                    </div>

                    <div
                      className={`mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[9px] font-black uppercase tracking-widest ${
                        isDone
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : "bg-slate-50 text-slate-600 border-slate-200"
                      }`}
                    >
                      {isDone && <CheckCircle2 size={10} />}
                      {item.status}
                    </div>
                  </div>

                  {/* COLUMN 2: NEW FINANCIAL DETAIL SECTION */}
                  <div className="md:border-l md:border-slate-100 md:pl-8">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                      Fabricator Commission
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="bg-blue-50 p-1.5 rounded text-blue-600">
                        <IndianRupee size={12} />
                      </div>
                      <p className="text-[16px] font-black text-slate-900 tabular-nums">
                        {item.fabricator_commission
                          ? Number(item.fabricator_commission).toLocaleString(
                              "en-IN",
                            )
                          : "0.00"}
                      </p>
                    </div>
                    <p className="text-[8px] text-slate-400 mt-1 font-medium italic">
                      * Commission subject to audit
                    </p>
                  </div>

                  {/* COLUMN 3: UPDATED TIMESTAMP */}
                  <div className="md:text-right">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                      Last Site Update
                    </p>
                    <div className="flex items-center md:justify-end gap-2 text-slate-900">
                      <Clock size={14} className="text-slate-400" />
                      <p className="text-[12px] font-black tabular-nums">
                        {new Date(item.date)
                          .toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                          .toUpperCase()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* SYSTEM FOOTER */}
      <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
        <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">
          BHSquare Operations Management
        </span>
        <span className="text-[8px] font-bold text-slate-300 uppercase">
          ID: FAB-{fabData[0]?.id?.toString().padStart(3, "0") || "000"}
        </span>
      </div>
    </div>
  );
};

const WiringModule = ({ customerId }) => {
  const [wiringData, setWiringData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `/api/wiring/getWiringItemsByCustomerId/${customerId}`,
        { withCredentials: true },
      );
      if (res.status === 200) {
        setWiringData(res.data.data);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (customerId) fetchData();
  }, [customerId]);

  if (!loading && !wiringData) return null;

  const isComplete =
    wiringData?.status?.toLowerCase() === "done" ||
    wiringData?.status?.toLowerCase() === "completed";

  return (
    <div className="crm-surface bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
      {/* HEADER: UPDATED WITH TECHNICIAN NAME & DATE */}
      <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-start bg-white">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <Zap size={18} className="text-[#1a5695]" />
            <h3 className="text-[12px] font-black uppercase tracking-[0.15em] text-slate-800">
              Wiring & Electrical Specs
            </h3>
          </div>

          {/* Technician & Date Info Row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 ml-7">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                Technician:
              </span>
              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">
                {wiringData?.technician_name || "Unassigned"}
              </span>
            </div>

            <span className="text-slate-200 text-[10px]">•</span>

            {/* Date Label */}
            <div className="flex items-center gap-1.5">
              <Calendar size={10} className="text-slate-400" />
              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                Date:
              </span>
              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">
                {wiringData?.date}
              </span>
            </div>
          </div>
        </div>

        <div
          className={`flex items-center gap-2 px-3 py-1 rounded-md border text-[9px] font-black uppercase tracking-widest ${
            isComplete
              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
              : "bg-slate-50 text-slate-600 border-slate-200"
          }`}
        >
          {isComplete && <CheckCircle2 size={10} />}
          {wiringData?.status || "Pending"}
        </div>
      </div>

      {/* ITEMS LIST */}
      <div className="divide-y divide-slate-100">
        {loading ? (
          <div className="p-10 text-center animate-pulse text-[10px] font-black text-slate-300 uppercase tracking-widest">
            Loading Electrical Data...
          </div>
        ) : (
          wiringData?.items?.map((item) => (
            <div
              key={item.wiring_item_id}
              className="px-8 py-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors"
            >
              <div className="flex items-center gap-6">
                {/* DYNAMIC COLOR INDICATOR */}
                <div
                  className="w-10 h-10 rounded-xl border border-slate-100 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor:
                      item.color?.toLowerCase() === "white"
                        ? "#f8fafc"
                        : item.color?.toLowerCase(),
                    boxShadow: `inset 0 0 0 1px rgba(0,0,0,0.05)`,
                  }}
                >
                  <Activity
                    size={16}
                    className={
                      ["black", "blue", "red"].includes(
                        item.color?.toLowerCase(),
                      )
                        ? "text-white/70"
                        : "text-slate-400"
                    }
                  />
                </div>

                <div>
                  <p className="text-[13px] font-bold text-slate-900 uppercase tracking-tight">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-[10px] font-black text-[#1a5695] uppercase tracking-wider">
                      {item.wire_type}
                    </span>
                    <span className="text-slate-200">•</span>
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Ruler size={10} /> {item.gauge} SQMM
                    </span>
                  </div>
                </div>
              </div>

              {/* QUANTITY SECTION */}
              <div className="text-right">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">
                  Length
                </p>
                <p className="text-lg font-black text-slate-900 tabular-nums leading-none">
                  {item.qty}
                  <span className="text-[10px] ml-1 text-slate-300 font-bold uppercase tracking-tighter">
                    mtrs
                  </span>
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* SYSTEM FOOTER */}
      <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
          BHSquare Electrical Log
        </span>
        <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">
          REG-ID: W-{wiringData?.wiring_id?.toString().padStart(3, "0")}
        </span>
      </div>
    </div>
  );
};

const EditCustomerModal = ({ lead, onClose, onUpdated }) => {
  const [formData, setFormData] = useState({
    customer_name: lead?.customer_name || "",
    contact_number: lead?.contact_number || "",
    installation_type: lead?.installation_type || "",
    source_id: lead?.source_id || 0,
    // panel_wattage: lead?.panel_wattage || "",
    // number_of_panels: lead?.number_of_panels || "",
    // number_of_inverters: lead?.number_of_inverters || "",
    total_capacity: lead?.total_capacity || "",
    // inverter_capacity: lead?.inverter_capacity || "",
    address: lead?.address || "",
    estimation_sent: lead.estimation_sent,
    loan_required: lead.loan_required,
    site_visited: lead.site_visited,
  });
  const getSources = async () => {
    try {
      const result = await axios.get(`/api/sources/fetchSources`, {
        withCredentials: true,
      });

      setSources(result.data.data);

      result.data.data.map((v) => {
        sourceMap[v.id] = v.name;
      });
    } catch (error) {}
  };
  useEffect(() => {
    getSources();
  }, []);
  const [sources, setSources] = useState([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    console.log(docId);
    if (docId == 0) {
      setSaving(false);
      return;
    }
    try {
      const res = await axios.put(
        `/api/leads/updateCustomerBio/${lead.id}`,
        { ...formData, registration_id: docId },
        {
          withCredentials: true,
        },
      );

      if (res.status === 200) {
        onUpdated(res.data?.data || formData);
        onClose();
        location.reload();
      }
    } catch (err) {
      console.error("Failed to update customer:", err);

      setError(
        err?.response?.data?.message ||
          "Failed to update customer details. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* BACKDROP */}
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        onClick={!saving ? onClose : undefined}
      />

      {/* MODAL */}
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-[32px] shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        {/* HEADER */}
        <div className="sticky top-0 z-10 px-8 py-6 bg-white border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-[#1a5695] uppercase tracking-[0.2em] mb-2">
              Customer Management
            </p>

            <h2 className="text-3xl lg:text-4xl font-black text-slate-900 uppercase tracking-tight">
              Edit Customer Bio & Site
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors disabled:opacity-50"
          >
            <X size={18} className="text-slate-600" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CUSTOMER DETAILS */}

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                Full Name
              </label>

              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1a5695] focus:ring-2 focus:ring-blue-100 outline-none text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                Phone Number
              </label>

              <input
                type="text"
                name="contact_number"
                value={formData.contact_number}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1a5695] focus:ring-2 focus:ring-blue-100 outline-none text-sm font-semibold"
              />
            </div>

            {/* Project Category */}

            {/* Project Category */}
            <div className="md:col-span-2 space-y-1">
              <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase">
                Project Category
              </label>

              <select
                name="installation_type"
                value={formData.installation_type}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-[#1a5695]"
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
              </select>
            </div>

            {/* Source Name */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                Source Name
              </label>

              <select
                name="source_id"
                value={formData.source_id}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1a5695] focus:ring-2 focus:ring-blue-100 outline-none text-sm font-semibold appearance-none"
              >
                {sources.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            {/* PROJECT STATUS */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                Site Visited
              </label>

              <select
                name="site_visited"
                value={String(formData.site_visited)}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1a5695] focus:ring-2 focus:ring-blue-100 outline-none text-sm font-semibold"
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                Loan Required
              </label>

              <select
                name="loan_required"
                value={String(formData.loan_required)}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1a5695] focus:ring-2 focus:ring-blue-100 outline-none text-sm font-semibold"
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                Estimation Sent
              </label>

              <select
                name="estimation_sent"
                value={String(formData.estimation_sent)}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1a5695] focus:ring-2 focus:ring-blue-100 outline-none text-sm font-semibold"
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            {/* ADDRESS */}
            <div className="md:col-span-2">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                Installation Address
              </label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1a5695] focus:ring-2 focus:ring-blue-100 outline-none text-sm font-semibold resize-none"
              />
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mt-6 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-semibold">
              {error}
            </div>
          )}

          {/* ACTIONS */}
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 rounded-xl bg-[#1a5695] hover:bg-[#144579] text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-100 transition-all disabled:opacity-50"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CustomerMaster = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { customerId, leadId } = location.state || {};

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lead, setLead] = useState(null);
  const [stages, setStages] = useState([]);
  const [csNo, setCsNo] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);

  const formatIST = (dateString) => {
    if (!dateString) return null;

    const date = new Date(dateString); // already ISO UTC (Z format)

    if (isNaN(date.getTime())) return "Invalid Date";

    return date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  useEffect(() => {
    const fetchCore = async () => {
      try {
        const [lRes, sRes] = await Promise.all([
          axios.get(`/api/leads/fetchLeadById/${leadId}`, {
            withCredentials: true,
          }),
          axios.get(`/api/customers/fetchCustomerStages/${customerId}`, {
            withCredentials: true,
          }),
        ]);
        setLead(lRes.data?.data);
        customerName = lRes.data?.data.customer_name;
        contactNumber = lRes.data?.data.contact_number;
        setStages(sRes.data?.data || []);
      } catch (err) {
      } finally {
        setTimeout(() => setLoading(false), 800);
      }
    };

    if (!customerId || !leadId) {
      navigate("/customers");
      return;
    }
    fetchCore();
  }, [customerId, leadId, navigate]);

  return (
    <div className="crm-shell min-h-screen bg-[#f8fafc] flex font-sans text-slate-900">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activePage="Customers"
      />
      <div className="crm-workspace flex-1 lg:ml-64 flex flex-col min-w-0">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="crm-main p-4 lg:p-10 max-w-[1600px] mx-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-40">
              <div className="w-16 h-16 border-4 border-slate-100 border-t-[#1a5695] rounded-full animate-spin"></div>
              <h2 className="mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                Syncing Profile...
              </h2>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="px-3 py-1 bg-[#1a5695] text-white text-[10px] font-black rounded-full uppercase tracking-widest shadow-lg shadow-blue-100">
                      CUST-{customerId}
                    </span>
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-black rounded-full uppercase border border-emerald-200">
                      <Activity size={12} /> Live Status
                    </span>
                  </div>
                  <h1 className="text-3xl lg:text-4xl font-black tracking-tight uppercase leading-none text-slate-900">
                    {lead?.customer_name}
                  </h1>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-7 space-y-8">
                  <ModuleCard
                    title="Customer Bio & Site"
                    icon={<User size={18} />}
                    headerAction={
                      <button
                        type="button"
                        onClick={() => setEditModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-[#1a5695] hover:bg-[#1a5695] hover:text-white border border-blue-100 transition-all text-[10px] font-black uppercase tracking-widest"
                      >
                        <Edit3 size={14} />
                        Edit
                      </button>
                    }
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-6">
                      {/* CS No. — highlighted special reference */}
                      {csNo && (
                        <div className="group relative col-span-full overflow-hidden rounded-2xl border border-[#1a5695]/20 bg-gradient-to-br from-[#1a5695] via-[#18508a] to-[#123f6e] p-5 text-white shadow-lg shadow-blue-900/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:p-6">
                          {/* soft glows */}
                          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-amber-300/20 blur-3xl" />
                          <div className="pointer-events-none absolute -bottom-14 -left-10 h-36 w-36 rounded-full bg-emerald-400/10 blur-3xl" />

                          <div className="relative flex flex-wrap items-center justify-between gap-4">
                            <div className="flex min-w-0 items-center gap-4">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-amber-300 ring-1 ring-white/20 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
                                <BadgeCheck size={22} />
                              </div>

                              <div className="min-w-0">
                                <p className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.25em] text-blue-100">
                                  <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                                  CS No.
                                </p>
                                <p className="mt-1 select-all break-words text-xl font-black tracking-[0.14em] text-white tabular-nums sm:text-2xl">
                                  {csNo}
                                </p>
                              </div>
                            </div>

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-amber-200">
                              <CheckCircle2 size={12} />
                              Special Reference
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Section: Customer Details */}
                      <DataField
                        label="Full Name"
                        value={lead?.customer_name}
                      />
                      <DataField
                        label="Phone Number"
                        value={lead?.contact_number}
                      />

                      {/* Section: System Specifications */}
                      <DataField
                        label="System Type"
                        value={lead?.installation_type}
                      />
                      <DataField label="Source Name" value={lead?.source} />
                      <DataField
                        label="Panel Wattage"
                        value={lead?.panel_wattage}
                      />
                      <DataField
                        label="Number of Panels"
                        value={lead?.number_of_panels}
                      />
                      <DataField
                        label="Number of Inverters"
                        value={lead?.number_of_inverters}
                      />
                      <DataField
                        label="Panel Capacity"
                        value={
                          lead?.total_capacity != null
                            ? `${(lead.total_capacity / 1000).toFixed(2)} KW`
                            : "—"
                        }
                      />

                      <DataField
                        label="Inverter Capacity"
                        value={
                          lead?.inverter_capacity
                            ? `${lead.inverter_capacity} kW`
                            : "—"
                        }
                      />

                      {/* Project Status */}
                      <DataField
                        label="Site Visited"
                        value={
                          lead?.site_visited == null
                            ? "—"
                            : lead.site_visited
                              ? "Yes"
                              : "No"
                        }
                      />
                      <DataField
                        label="Loan Required"
                        value={
                          lead?.loan_required == null
                            ? "—"
                            : lead.loan_required
                              ? "Yes"
                              : "No"
                        }
                      />
                      <DataField
                        label="Estimation Sent"
                        value={
                          lead?.estimation_sent == null
                            ? "—"
                            : lead.estimation_sent
                              ? "Yes"
                              : "No"
                        }
                      />

                      {/* Full Width Field */}
                      <DataField
                        label="Installation Address"
                        value={lead?.address}
                      />
                    </div>
                  </ModuleCard>
                  <NameChangeModule customerId={customerId} />
                  <TechnicalModule
                    customerId={customerId}
                    onTechLoaded={setCsNo}
                  />
                  <LoanModule customerId={customerId} />
                  <KitModule customerId={customerId} />
                  <DispatchModule customerId={customerId} />
                  <FabricationModule customerId={customerId} />
                  <WiringModule customerId={customerId} />
                </div>

                <div className="lg:col-span-5">
                  <div className="bg-white rounded-[40px] border border-slate-200 shadow-xl overflow-hidden sticky top-10">
                    <div className="p-8 border-b border-slate-100 bg-[#1a5695] text-white flex justify-between items-center">
                      <h3 className="text-sm font-black uppercase tracking-widest">
                        Project Timeline
                      </h3>
                      <Clock size={20} className="opacity-50" />
                    </div>
                    <div className="p-10 relative">
                      <div className="absolute left-[51px] top-12 bottom-12 w-[2px] bg-slate-100" />
                      {stages.map((stage) => (
                        <div
                          key={stage.id}
                          className="relative flex items-start gap-8 pb-12 last:pb-0"
                        >
                          <div
                            className={`relative z-10 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${stage.status === "done" ? "bg-emerald-500 text-white shadow-lg" : stage.status === "pending" ? "bg-[#1a5695] text-white animate-pulse" : "bg-slate-100 text-slate-300"}`}
                          >
                            {stage.status === "done" ? (
                              <CheckCircle2 size={16} />
                            ) : (
                              <Clock size={16} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4
                              className={`text-[12px] font-black uppercase tracking-widest mb-3 ${stage.status === "not_used" ? "text-slate-300" : "text-slate-800"}`}
                            >
                              {stage.name}
                            </h4>
                            <div className="flex flex-col gap-2">
                              {stage.started_at && (
                                <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 bg-slate-50 self-start px-3 py-1.5 rounded-lg border border-slate-100 uppercase">
                                  <Calendar
                                    size={12}
                                    className="text-blue-50"
                                  />
                                  Started: {formatIST(stage.started_at)}
                                </div>
                              )}
                              {stage.completed_at && (
                                <div className="flex items-center gap-2 text-[9px] font-black text-emerald-600 bg-emerald-50 self-start px-3 py-1.5 rounded-lg border border-emerald-100 uppercase">
                                  <CheckCircle2 size={12} /> Finished:
                                  {formatIST(stage.completed_at)}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {editModalOpen && lead && (
          <EditCustomerModal
            lead={lead}
            onClose={() => setEditModalOpen(false)}
            onUpdated={(updatedLead) => {
              setLead((prev) => ({
                ...prev,
                ...updatedLead,
              }));
            }}
          />
        )}
      </div>
    </div>
  );
};

export default CustomerMaster;

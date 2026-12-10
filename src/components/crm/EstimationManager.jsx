import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Edit3,
  X,
  Loader2,
  Save,
  Layers,
  IndianRupee,
  Zap,
  Trash2,
  ChevronDown,
  Download,
} from "lucide-react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import axios from "axios";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { downloadEstimationsPDF } from "../../utils/pdfUtils";

const EstimationManager = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);

  const [estimations, setEstimations] = useState([]);
  const [estimationTypes, setEstimationTypes] = useState([]);
  const [phaseTypes, setPhaseTypes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState(null);

  const navigate = useNavigate();

  const [phaseId, setPhaseId] = useState(1);

  // Inverter States
  const [inverters, setInverters] = useState([]);
  const [isInverterModalOpen, setIsInverterModalOpen] = useState(false);
  const [inverterLoading, setInverterLoading] = useState(false);
  const [inverterFormData, setInverterFormData] = useState({
    id: null,
    kw: "",
    price: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    type_id: "",
    qty: "",
    price: "",
    gst: "",
    phase_type_id: phaseId,
  });
  const handleDeleteClick = async (item) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete "${item.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      console.log("Estimation ID:", item.id);

      try {
        const res = await axios.delete(
          `/api/estimation/deleteEstimation/${item.id}`,
          {
            withCredentials: true,
          },
        );

        if (res.data?.success) {
          await Swal.fire({
            title: "Deleted!",
            text: "Estimation deleted successfully.",
            icon: "success",
            confirmButtonColor: "#1a5695",
          });

          getEstimations();
        }
      } catch (error) {
        console.error("Delete error:", error);

        Swal.fire({
          title: "Error!",
          text: error.response?.data?.message || "Failed to delete estimation.",
          icon: "error",
          confirmButtonColor: "#dc2626",
        });
      }
    }
  };

  const getEstimations = async () => {
    setTableLoading(true);
    try {
      const res = await axios.get(`/api/estimation/getEstimations/${phaseId}`, {
        withCredentials: true,
      });
      if (res.data?.success) {
        setEstimations(res.data.data);
      }
    } catch (error) {
      toast.error("Failed to load estimations");
    } finally {
      setTableLoading(false);
    }
  };

  const getEstimationTypes = async () => {
    try {
      const res = await axios.get("/api/estimation/getEstimationTypes", {
        withCredentials: true,
      });
      if (res.data?.success) {
        setEstimationTypes(res.data.data);
      }
    } catch (error) {}
  };

  const getPhaseTypes = async () => {
    try {
      const res = await axios.get("/api/estimation/getAllPhaseTypes", {
        withCredentials: true,
      });
      if (res.data?.success) {
        setPhaseTypes(res.data.data || []);
      }
    } catch (error) {
      toast.error("Failed to load phase types");
    }
  };

  const getInverters = async () => {
    try {
      const res = await axios.get("/api/estimation/getInverters", {
        withCredentials: true,
      });
      if (res.data?.success) {
        setInverters(res.data.data);
      }
    } catch (error) {
      toast.error("Failed to load inverters");
    }
  };

  useEffect(() => {
    // getEstimations();
    getEstimationTypes();
    getPhaseTypes();
    getInverters();
  }, []);

  useEffect(() => {
    getEstimations();
  }, [phaseId]);

  const handleEditClick = (item) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      type_id: item.type_id || item.type?.id || "",
      qty: item.qty || "",
      price: item.price || "",
      gst: item.gst || "",
      phase_type_id: phaseId,
    });
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingId(null);
    setFormData({
      name: "",
      type_id: "",
      qty: "",
      price: "",
      gst: "",
      phase_type_id: phaseId,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    console.log(formData);

    try {
      let res = editingId
        ? await axios.put(
            `/api/estimation/updateEstimation/${editingId}`,
            formData,
            { withCredentials: true },
          )
        : await axios.post("/api/estimation/addEstimation", formData, {
            withCredentials: true,
          });

      if (res.status === 200 || res.status === 201) {
        toast.success(
          editingId ? "Estimation updated!" : "Estimation created!",
        );
        setIsModalOpen(false);
        getEstimations();
      }
    } catch (error) {
      toast.error("Operation failed");
    } finally {
      setLoading(false);
    }
  };

  // Open modal for CREATING a new inverter
  const handleAddInverterClick = () => {
    setInverterFormData({
      id: null,
      kw: "",
      price: "",
    });
    setIsInverterModalOpen(true);
  };

  // Open modal for EDITING an existing inverter
  const handleEditInverterClick = (inverter) => {
    setInverterFormData({
      id: inverter.id,
      kw: inverter.kw,
      price: inverter.price,
    });
    setIsInverterModalOpen(true);
  };

  // Handle both ADD and EDIT submissions
  const handleInverterSubmit = async (e) => {
    e.preventDefault();
    setInverterLoading(true);

    const isEditing = Boolean(inverterFormData.id);

    try {
      const res = isEditing
        ? await axios.put(
            `/api/estimation/updateInverter/${inverterFormData.id}`,
            inverterFormData,
            { withCredentials: true },
          )
        : await axios.post("/api/estimation/addInverter", inverterFormData, {
            withCredentials: true,
          });

      if (res.status === 200 || res.status === 201 || res.data?.success) {
        toast.success(
          isEditing ? "Inverter rate updated!" : "Inverter rate added!",
        );
        setIsInverterModalOpen(false);
        getInverters();
      }
    } catch (error) {
      toast.error(
        isEditing ? "Failed to update inverter" : "Failed to add inverter",
      );
    } finally {
      setInverterLoading(false);
    }
  };

  // Helper to calculate total cost when GST is a percentage
  const calculateItemTotal = (price, qty, gstPercent) => {
    const baseCost = parseFloat(price || 0) * parseFloat(qty || 0);
    const gstRate = parseFloat(gstPercent || 0) / 100;
    return baseCost + baseCost * gstRate;
  };

  // Grand total across all estimations
  const globalGrandTotal = estimations.reduce((sum, item) => {
    return sum + calculateItemTotal(item.price, item.qty, item.gst);
  }, 0);

  const formatCurrency = (num) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);

  const selectedPhaseName =
    phaseTypes.find((phase) => String(phase.id) === String(phaseId))?.name ||
    {
      1: "Residential - 1 Phase",
      2: "Residential - 3 Phase",
      3: "Commercial - 1 Phase",
      4: "Commercial - 3 Phase",
    }[phaseId] ||
    `Phase ${phaseId}`;

  const handleDownloadPDF = async () => {
    try {
      setPdfLoading(true);
      await new Promise((resolve) => requestAnimationFrame(resolve));

      downloadEstimationsPDF({
        estimations,
        searchQuery,
        phaseId,
        phaseName: selectedPhaseName,
      });

      toast.success("PDF downloaded successfully");
    } catch (error) {
      console.error("PDF download failed:", error);
      toast.error(error.message || "Failed to download PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  const groupedEstimations = estimations
    .filter((item) =>
      item.name?.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .reduce((acc, item) => {
      const typeName = item.type?.name || "Uncategorized";
      if (!acc[typeName]) acc[typeName] = [];
      acc[typeName].push(item);
      return acc;
    }, {});

  // Real-time calculation for modal preview
  const currentModalTotal = calculateItemTotal(
    formData.price,
    formData.qty,
    formData.gst,
  );

  return (
    <div className="crm-shell min-h-screen bg-slate-50 flex">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activePage="Estimations"
      />

      <div className="crm-workspace flex-1 lg:ml-64 flex flex-col min-w-0">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main className="crm-main p-4 lg:p-8">
          {/* Header */}

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h1 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight uppercase">
              Estimation Services
            </h1>
            <div className="flex flex-col items-end gap-3">
              <div className="flex gap-3">
                <button
                  onClick={handleAddNew}
                  className="flex items-center gap-2 px-6 py-3 bg-[#1a5695] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-lg"
                >
                  <Plus size={16} /> Add Estimation
                </button>
                <button
                  onClick={() => navigate("/phasetypes")}
                  className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-lg"
                >
                  <Layers size={16} /> Go to Phases
                </button>
                <button
                  onClick={handleDownloadPDF}
                  disabled={pdfLoading}
                  className="flex items-center gap-2 px-6 py-3 bg-[#1a5695] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {pdfLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Download size={16} />
                  )}
                  {pdfLoading ? "Generating..." : "Download PDF"}
                </button>
              </div>

              <div className="bg-white border border-slate-200 px-6 py-3 rounded-2xl shadow-sm flex items-center gap-4">
                <div className="p-2 bg-green-50 text-green-600 rounded-xl">
                  <IndianRupee size={20} />
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                    Total Estimations Value (Incl. GST)
                  </p>
                  <p className="text-xl font-black text-slate-800 tracking-tight">
                    {formatCurrency(globalGrandTotal)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="crm-surface bg-white p-4 rounded-3xl border border-slate-200 mb-6 flex items-center gap-3 shadow-sm">
            <div className="flex-1 relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold"
                placeholder="Search estimations by name..."
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Phase Selection */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-50 text-[#1a5695] rounded-2xl">
                <Layers size={20} />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  Estimation Phase
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-1">
                  Select your system configuration
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-80">
              <select
                onChange={(e) => {
                  setPhaseId(e.target.value);
                  setFormData({
                    ...formData,
                    phase_type_id: e.target.value,
                  });
                }}
                name="phase"
                id="phase"
                className="w-full appearance-none bg-slate-50 border border-slate-200 hover:border-[#1a5695] focus:border-[#1a5695] focus:ring-4 focus:ring-blue-100 rounded-2xl px-5 py-4 pr-12 text-sm font-bold text-slate-700 outline-none transition-all cursor-pointer"
              >
                <option value={0} key={0}>
                  Select Phase
                </option>
                {phaseTypes.length > 0 ? (
                  phaseTypes.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="1">Residential - 1 Phase</option>
                    <option value="2">Residential - 3 Phase</option>
                    <option value="3">Commercial - 1 Phase</option>
                    <option value="4">Commercial - 3 Phase</option>
                  </>
                )}
              </select>

              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#1a5695]">
                <ChevronDown size={18} />
              </div>
            </div>
          </div>

          {/* Inverter Rates Section */}
          <div className="mb-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-50 text-amber-500 rounded-xl">
                  <Zap size={18} />
                </div>
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                  Standard Inverter Rates
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-3 py-1 rounded-full hidden sm:inline-block">
                  {inverters.length} System Ratings
                </span>

                {/* ADD INVERTER BUTTON */}
                <button
                  onClick={handleAddInverterClick}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm active:scale-95"
                >
                  <Plus size={14} /> Add Inverter
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {inverters.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:border-slate-300 transition-all"
                >
                  <div>
                    <span className="text-xs font-black text-slate-400 uppercase tracking-wider block mb-0.5">
                      Capacity
                    </span>
                    <span className="text-base font-black text-slate-800">
                      {parseFloat(inv.kw).toFixed(2)} kW
                    </span>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-0.5">
                        Base Price
                      </span>
                      <span className="text-base font-black text-emerald-600">
                        {formatCurrency(parseFloat(inv.price))}
                      </span>
                    </div>
                    <button
                      onClick={() => handleEditInverterClick(inv)}
                      className="p-2.5 bg-white border border-slate-200 hover:bg-[#1a5695] hover:text-white hover:border-[#1a5695] text-slate-500 rounded-xl transition-all shadow-sm"
                      title="Edit Inverter Price"
                    >
                      <Edit3 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {tableLoading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[40px] border border-slate-200">
              <Loader2 className="animate-spin text-[#1a5695]" size={48} />
            </div>
          ) : (
            <div className="space-y-10">
              {Object.entries(groupedEstimations).map(([typeGroup, items]) => {
                const groupTotal = items.reduce(
                  (sum, item) =>
                    sum + calculateItemTotal(item.price, item.qty, item.gst),
                  0,
                );

                return (
                  <div
                    key={typeGroup}
                    className="animate-in fade-in slide-in-from-bottom-4 duration-500"
                  >
                    <div className="flex items-center gap-4 mb-4 px-2">
                      <div className="p-2 bg-[#1a5695] rounded-xl text-white shadow-md">
                        <Layers size={18} />
                      </div>
                      <div>
                        <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                          {typeGroup}
                        </h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">
                          {items.length} Items
                        </p>
                      </div>
                      <div className="flex-1 h-[1px] bg-slate-200 ml-2"></div>
                    </div>

                    <div className="crm-surface bg-white rounded-[32px] border border-slate-200 overflow-x-auto shadow-sm">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50/50">
                          <tr>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase w-16 text-center">
                              No.
                            </th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase min-w-[200px]">
                              Estimation Name
                            </th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase w-28 text-center">
                              Qty
                            </th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase w-36">
                              Unit Price
                            </th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase w-32">
                              GST (%)
                            </th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase w-44">
                              Total Cost (Incl. GST)
                            </th>
                            <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase w-20 text-right">
                              Edit
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {items.map((item, index) => {
                            const itemTotal = calculateItemTotal(
                              item.price,
                              item.qty,
                              item.gst,
                            );

                            return (
                              <tr
                                key={item.id}
                                className="hover:bg-slate-50/80 transition-colors"
                              >
                                <td className="px-6 py-4 text-xs font-black text-slate-300 text-center">
                                  #{index + 1}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="font-bold text-slate-800 text-sm">
                                    {item.name}
                                  </div>
                                  <div className="text-[9px] font-black text-[#1a5695] uppercase">
                                    {item.type?.name || "Service"}
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <span className="text-sm font-black px-3 py-1 rounded-lg text-slate-700 bg-slate-100">
                                    {parseFloat(item.qty || 0).toFixed(2)}
                                  </span>
                                </td>
                                <td className="px-6 py-4 font-bold text-slate-600 text-sm">
                                  {formatCurrency(parseFloat(item.price || 0))}
                                </td>
                                <td className="px-6 py-4 font-bold text-slate-600 text-sm">
                                  {item.gst
                                    ? `${parseFloat(item.gst).toFixed(2)}%`
                                    : "—"}
                                </td>
                                <td className="px-6 py-4 font-black text-emerald-600 text-sm">
                                  {formatCurrency(
                                    Math.round(Math.abs(itemTotal)),
                                  )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    {/* Edit */}
                                    <button
                                      onClick={() => handleEditClick(item)}
                                      className="p-2 text-slate-400 hover:text-[#1a5695] border border-slate-100 hover:border-[#1a5695] rounded-xl transition-all"
                                      title="Edit Estimation"
                                    >
                                      <Edit3 size={14} />
                                    </button>

                                    {/* Delete */}
                                    <button
                                      onClick={() => handleDeleteClick(item)}
                                      className="p-2 text-slate-400 hover:text-red-600 border border-slate-100 hover:border-red-200 hover:bg-red-50 rounded-xl transition-all"
                                      title="Delete Estimation"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot className="bg-slate-50/80 border-t border-slate-100">
                          <tr className="font-black text-slate-800">
                            <td
                              colSpan="5"
                              className="px-6 py-4 text-[10px] uppercase text-right text-slate-400"
                            >
                              Type Subtotal (Incl. GST):
                            </td>
                            <td className="px-6 py-4 text-sm text-[#1a5695]">
                              {formatCurrency(Math.round(Math.abs(groupTotal)))}
                            </td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* EDIT INVERTER MODAL */}
      {isInverterModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden border border-white/20 animate-in zoom-in duration-300">
            <div className="p-8 text-white flex justify-between items-center bg-amber-500">
              <div>
                <h2 className="text-xl font-black uppercase">
                  Edit Inverter Rate
                </h2>
                <p className="text-white/60 text-[10px] font-bold uppercase mt-1">
                  Inverter System Configuration
                </p>
              </div>
              <button
                onClick={() => setIsInverterModalOpen(false)}
                className="p-2 hover:bg-white/10 rounded-full"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleInverterSubmit} className="p-8 space-y-5">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                  System kW Rating
                </label>
                <input
                  required
                  type="number"
                  step="0.01"
                  className="w-full mt-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold"
                  value={inverterFormData.kw}
                  onChange={(e) =>
                    setInverterFormData({
                      ...inverterFormData,
                      kw: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                  Price (₹)
                </label>
                <input
                  required
                  type="number"
                  step="0.01"
                  className="w-full mt-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold"
                  value={inverterFormData.price}
                  onChange={(e) =>
                    setInverterFormData({
                      ...inverterFormData,
                      price: e.target.value,
                    })
                  }
                />
              </div>

              <button
                disabled={inverterLoading}
                type="submit"
                className="w-full py-4 bg-amber-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg flex items-center justify-center gap-3 transition-transform active:scale-95"
              >
                {inverterLoading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <>
                    <Save size={18} /> Update Inverter Rate
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ESTIMATION MODAL FORM */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden border border-white/20 animate-in zoom-in duration-300">
            <div
              className={`p-8 text-white flex justify-between items-center ${
                editingId ? "bg-amber-500" : "bg-[#1a5695]"
              }`}
            >
              <div>
                <h2 className="text-xl font-black uppercase">
                  {editingId ? "Edit Estimation" : "Add New Estimation"}
                </h2>
                <p className="text-white/60 text-[10px] font-bold uppercase mt-1">
                  Estimation Management
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-white/10 rounded-full"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                  Estimation Name
                </label>
                <input
                  required
                  type="text"
                  className="w-full mt-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold uppercase"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                  Estimation Type
                </label>
                <select
                  required
                  className="w-full mt-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold"
                  value={formData.type_id}
                  onChange={(e) =>
                    setFormData({ ...formData, type_id: e.target.value })
                  }
                >
                  <option value="" disabled>
                    Select Type
                  </option>
                  {estimationTypes.length > 0 ? (
                    estimationTypes.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="1">Installation</option>
                      <option value="2">Electrical</option>
                    </>
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                    Quantity
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    className="w-full mt-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold"
                    value={formData.qty}
                    onChange={(e) =>
                      setFormData({ ...formData, qty: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                    Price (₹)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    className="w-full mt-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                    GST (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 18"
                    className="w-full mt-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold"
                    value={formData.gst}
                    onChange={(e) =>
                      setFormData({ ...formData, gst: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
                    Total Cost (Incl. GST)
                  </label>
                  <div className="w-full mt-1 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-sm font-black text-emerald-700">
                    {formatCurrency(currentModalTotal)}
                  </div>
                </div>
              </div>

              <button
                disabled={loading}
                type="submit"
                className={`w-full py-4 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg flex items-center justify-center gap-3 transition-transform active:scale-95 ${
                  editingId ? "bg-amber-500" : "bg-[#1a5695]"
                }`}
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <>
                    <Save size={18} />
                    {editingId ? "Update Estimation" : "Confirm Entry"}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EstimationManager;

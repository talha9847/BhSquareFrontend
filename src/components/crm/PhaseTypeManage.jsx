import React, { useEffect, useState } from "react";
import { Search, Plus, Edit3, Trash2, Tags, Loader2, Save, AlertCircle } from "lucide-react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import axios from "axios";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { Modal, Button, Input } from "../ui";

const PhaseTypeManage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(true);
  const apiUrl = import.meta.env.VITE_API_URL;

  const [phaseTypes, setPhaseTypes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: "" });

  const getAllPhaseTypes = async () => {
    setTableLoading(true);
    try {
      const res = await axios.get(`/api/estimation/getAllPhaseTypes`, {
        withCredentials: true,
      });
      if (res.status === 200) {
        setPhaseTypes(res.data.data || res.data || []);
      }
    } catch (error) {
      toast.error("Failed to load phase types");
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    getAllPhaseTypes();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ name: "" });
    setIsModalOpen(true);
  };

  const handleEditClick = (phaseType) => {
    setEditingId(phaseType.id);
    setFormData({ name: phaseType.name });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to delete this phase type? This may affect estimations linked to it.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        const res = await axios.delete(
          `/api/estimation/deletePhaseType/${id}`,
          { withCredentials: true },
        );
        if (res.status === 200) {
          toast.success("Phase type deleted successfully");
          getAllPhaseTypes();
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Delete failed");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let res;
      if (editingId) {
        res = await axios.put(
          `/api/estimation/updatePhaseType/${editingId}`,
          formData,
          { withCredentials: true },
        );
      } else {
        res = await axios.post(`/api/estimation/createPhaseType`, formData, {
          withCredentials: true,
        });
      }

      if (res.status === 200 || res.status === 201) {
        toast.success(editingId ? "Phase type updated!" : "Phase type created!");
        setIsModalOpen(false);
        getAllPhaseTypes();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const filteredPhaseTypes = phaseTypes.filter((phaseType) =>
    phaseType.name?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="crm-shell min-h-screen bg-slate-50 flex">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activePage="Phase Types"
      />

      <div className="crm-workspace flex-1 lg:ml-64 flex flex-col min-w-0">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main className="crm-main p-4 lg:p-8">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
            <h1 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight uppercase">
              Phase Type Directory
            </h1>
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-lg active:scale-95"
            >
              <Plus size={16} /> New Phase Type
            </button>
          </div>

          {/* SEARCH BAR */}
          <div className="crm-surface bg-white p-4 rounded-3xl border border-slate-200 mb-6 flex items-center gap-3 shadow-sm">
            <div className="flex-1 relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none text-sm font-bold"
                placeholder="Search phase types..."
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* TABLE SECTION */}
          <div className="crm-surface bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm min-h-[400px] relative">
            {tableLoading ? (
              <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-10">
                <Loader2 className="animate-spin text-slate-800" size={40} />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-separate border-spacing-0">
                  <thead className="bg-slate-50/50">
                    <tr>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        No.
                      </th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Phase Type
                      </th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredPhaseTypes.length > 0 ? (
                      filteredPhaseTypes.map((phaseType, index) => (
                        <tr
                          key={phaseType.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="px-6 py-4 text-xs font-black text-slate-400">
                            #{index + 1}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center border border-slate-200">
                                <Tags size={14} />
                              </div>
                              <p className="font-bold text-slate-800 text-sm italic">
                                {phaseType.name}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleEditClick(phaseType)}
                                className="p-2.5 bg-slate-50 text-slate-400 hover:text-blue-600 rounded-xl transition-all border border-slate-100"
                              >
                                <Edit3 size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(phaseType.id)}
                                className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-600 rounded-xl transition-all border border-slate-100"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="3"
                          className="px-6 py-20 text-center text-slate-400 font-bold text-xs uppercase tracking-widest"
                        >
                          No Phase Types Found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* PHASE TYPE MODAL */}
      <Modal
        as="form"
        onSubmit={handleSubmit}
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? "Modify Phase Type" : "New Phase Type"}
        subtitle="Phase types are shared across estimation phases."
        eyebrow="Phase Type management"
        icon={Tags}
        tone={editingId ? "warning" : "primary"}
        size="sm"
        preventClose={loading}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              icon={Save}
              variant={editingId ? "warning" : "primary"}
            >
              {editingId ? "Update Phase Type" : "Create Phase Type"}
            </Button>
          </>
        }
      >
        <div className="crm-form-stack">
          <Input
            label="Phase Type Name"
            placeholder="e.g. Residential, Commercial..."
            value={formData.name}
            onChange={(e) =>
              setFormData({ name: e.target.value.toUpperCase() })
            }
            required
          />
        </div>
      </Modal>
    </div>
  );
};

export default PhaseTypeManage;

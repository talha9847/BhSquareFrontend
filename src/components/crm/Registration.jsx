import React, { useEffect, useState } from "react";
import { useForm, useFieldArray, get } from "react-hook-form";
import {
  Send,
  X,
  Hash,
  Search,
  CheckCircle,
  Zap,
  Calendar,
  User,
  Loader2,
  Box,
  Layers,
  MapPin,
  PenTool,
  ClipboardCheck,
  Pencil,
  FileText,
  ChevronRight,
  Trash2Icon,
  CreditCard,
  Check,
  Banknote,
  ChevronDown,
} from "lucide-react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import LeadNote from "./LeadNote";

const Registration = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loading2, setLoading2] = useState(false);
  const [loanRequired, setLoanRequired] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [cId, setCId] = useState(0);
  const [lId, setLId] = useState(0);
  const [edit, setEdit] = useState(false);
  const [load, setLoad] = useState(false);
  const [rId, setRId] = useState(0);
  const [dLoad, setDLoad] = useState(false);
  const [isModalOpen2, setIsModalOpen2] = useState(false);

  const [panels, setPanels] = useState([]);
  const [inverters, setInverters] = useState([]);

  const [brands, setBrands] = useState([{}]);

  const [isFinalizeModalOpen, setIsFinalizeModalOpen] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm();

  const {
    register: re1,
    handleSubmit: hs1,
    reset: rs1,
    watch,
    formState: { errors: errors1 },
  } = useForm();
  const selectedBrand = watch("panel_brand_id");
  const selectedInverterBrand = watch("inverter_brand_id");

  const fileteredPanel = panels.filter(
    (panel) => panel.brand.id === Number(selectedBrand),
  );
  const fileteredInverter = inverters.filter(
    (inv) => inv.brand.id === Number(selectedInverterBrand),
  );

  const getCustomers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `/api/registrations/getCustomersWithSummary`,
        { withCredentials: true },
      );
      if (res.status === 200) {
        setCustomers(res.data.data || []);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };
  const getPanels = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/registrations/getInventoryByCategory`, {
        withCredentials: true,
      });
      if (res.status === 200) {
        setPanels(res.data.data);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };
  const getInverters = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `/api/registrations/getInventoryByCategoryThree`,
        { withCredentials: true },
      );
      if (res.status === 200) {
        setInverters(res.data.data);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const getBrands = async () => {
    try {
      const res = await axios.get(`/api/kitready/getAllBrands`, {
        withCredentials: true,
      });
      if (res.status == 200) {
        setBrands(res.data.data);
      }
    } catch (error) {}
  };

  useEffect(() => {
    getCustomers();
    getBrands();
    getPanels();
    getInverters();
  }, []);

  const openRegistrationModal = (customer) => {
    if (
      customer.registration?.status?.toLowerCase() === "pending" ||
      customer.registration?.status?.toLowerCase() === "approved"
    ) {
      setSelectedCustomer(customer);

      const panelCount = customer.lead?.number_of_panels || 0;
      // const initialSerials =
      //   customer.registration?.panels?.length > 0
      //     ? customer.registration.panels.map((panel) => ({
      //         value: panel.serial_number,
      //       }))
      //     : Array.from({ length: panelCount }, () => ({ value: "" }));

      reset({
        customer_name: customer.lead?.customer_name || "",
        total_capacity: (customer.lead?.total_capacity / 1000).toFixed(2),
        registration_date: customer.registration?.registration_date,
        application_number: customer.registration?.application_number,
        agreement_date: customer.registration?.agreement_date,
        inverter_qty: customer.registration?.inverter_qty,
        panel_brand_id: customer.registration?.panel_brand_id,
        inverter_brand_id: customer.registration?.inverter_brand_id,
        panel_qty: panelCount,
        // panel_serials: initialSerials,
        inverter_capacity: (customer.lead.inverter_capacity / 1).toFixed(2),
      });

      setIsModalOpen(true);
    }
  };

  const handleDelete = async (item) => {
    await Swal.fire({
      title: "Are you sure?",
      text: `You want to delete ${item.lead.customer_name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      showLoaderOnConfirm: true,
      allowOutsideClick: () => !Swal.isLoading(),

      preConfirm: async () => {
        try {
          const response = await axios.delete(
            `/api/customers/deleteCustomerWithLead/${item.registration.customer_id}`,
          );

          if (response.status === 200) {
            getCustomers();
            return true;
          } else {
            throw new Error("Delete failed");
          }
        } catch (error) {
          Swal.showValidationMessage(
            error.response?.data?.message ||
              error.message ||
              "Failed to delete",
          );
        }
      },
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "Lead has been deleted successfully.",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    });
  };

  const onSubmit = async (data) => {
    try {
      setLoad(true);
      const res = await axios.post(
        `/api/registrations/registration`,
        {
          data: data,
          leadId: lId,
          customerId: cId,
        },
        { withCredentials: true },
      );

      if (res.status == 201) {
        getCustomers();
        setLoad(false);
        if (edit) toast.success("Edited Successfully");
        else toast.success("Registration Done");
        setIsModalOpen(false);
      }
    } catch (error) {
      setLoad(false);
      toast.error("Internal server error");
      setIsModalOpen(false);
    }
  };

  const completeRegistration = async () => {
    console.log(loanRequired);
    try {
      setLoad(true);
      const res = await axios.post(
        `/api/registrations/completeRegistration`,
        {
          registrationId: rId,
          customerId: cId,
          leadId: lId,
          loanRequired,
        },
        { withCredentials: true },
      );

      if (res.status == 200) {
        navigate("/loan");
      }
    } catch (error) {}
  };

  const confirmFinalize = async (data) => {
    try {
      if (rId > 0 && cId > 0 && lId > 0) {
        setLoad(true);

        const res = await axios.post(
          `/api/registrations/markRegistrationAsDone`,
          {
            registrationId: rId,
            data: data,
            customerId: cId,
            leadId: lId,
          },
          { withCredentials: true },
        );

        if (res.status === 200) {
          getCustomers();
          toast.success(res.data.message || "Done");
          setIsFinalizeModalOpen(false);
        }
      }
    } catch (error) {
      // 🔴 Extract backend message safely
      const message =
        error?.response?.data?.message || // your controller sends this
        error?.response?.data?.error || // fallback
        error.message || // axios/network error
        "Something went wrong";

      toast.error(message);
    } finally {
      setLoad(false);
    }
  };

  const handleDownloadFile = async (item) => {
    try {
      if (item.registration.id > 0) {
        setDLoad(true);
        const result = await axios.post(
          `/api/registrations/getFileGeneration`,
          { registrationId: item.registration.id },
          { responseType: "blob", withCredentials: true }, // ← tells axios to treat response as binary file
        );

        const url = window.URL.createObjectURL(new Blob([result.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute(
          "download",
          `agreement_${item.lead.customer_name}.docx`,
        );
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

        setDLoad(false);
      }
    } catch (error) {
      setDLoad(false);
    }
  };

  const handleUpdateStatus = async () => {
    setLoading2(true);
    try {
      const res = await axios.post(
        `/api/kitready/updateLoanFromRegistration`,
        {
          customerId: cId,
          loanRequired: loanRequired,
        },
        { withCredentials: true },
      );
      if (res.status === 200) {
        getCustomers();
        toast.success("Status updated successfully");
        setIsModalOpen(false);
      }
    } catch (error) {
      toast.error("Error updating status");
    } finally {
      setLoading2(false);
    }
  };

  const filteredCustomers = customers.filter((item) => {
    const name = item.lead?.customer_name?.toLowerCase() || "";
    const phone = item.lead?.contact_number || "";
    return (
      name.includes(searchQuery.toLowerCase()) || phone.includes(searchQuery)
    );
  });

  const handleLeadNoteSaved = (leadId, note) => {
    setCustomers((prev) =>
      prev.map((item) =>
        item.lead?.id === leadId
          ? { ...item, lead: { ...item.lead, notes: note } }
          : item,
      ),
    );
  };

  return (
    <div className="crm-shell min-h-screen bg-slate-50 flex">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activePage="Registration"
      />

      <div className="crm-workspace flex-1 lg:ml-64 flex flex-col min-w-0">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <main className="crm-main p-4 lg:p-8">
          <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight uppercase flex flex-wrap items-center gap-3">
                PORTAL REGISTRATION
                <button
                  onClick={() => {
                    navigate("/allregistration");
                  }}
                  className="flex items-center gap-1 bg-slate-200 text-slate-600 text-[10px] px-2 py-1 rounded-full hover:bg-slate-300 transition-all cursor-pointer"
                >
                  SHOW ALL REGISTRATIONS <ChevronRight size={12} />
                </button>
              </h1>
              <p className="text-sm text-slate-500 font-medium tracking-wide">
                Manage government portal entries
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search name or number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-[20px] outline-none focus:border-[#1a5695] transition-all text-sm font-bold shadow-sm"
              />
            </div>
          </div>

          <div className="crm-surface bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-separate border-spacing-0">
                <thead className="bg-slate-50/50">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      Customer
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      Address
                    </th>
                    <th className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      Notes
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      Capacity
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">
                      CS No
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">
                      Status
                    </th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    /* LOADING STATE */
                    <tr>
                      <td colSpan={7} className="py-24 text-center">
                        <Loader2
                          className="animate-spin text-[#1a5695] mx-auto"
                          size={36}
                        />
                      </td>
                    </tr>
                  ) : filteredCustomers.length > 0 ? (
                    /* DATA FOUND STATE */
                    filteredCustomers.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/80 transition-all group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {/* Avatar Box */}
                            <div className="w-12 h-12 bg-blue-50 text-[#1a5695] rounded-2xl flex items-center justify-center font-black border border-blue-100 uppercase text-[15px] leading-none">
                              {item.registration?.file_generation?.cs_no ||
                                "N/A"}
                            </div>
                            <div>
                              <p
                                onClick={() => {
                                  navigate("/master", {
                                    state: {
                                      customerId: item.id,
                                      leadId: item.lead.id,
                                    },
                                  });
                                }}
                                className="font-bold text-slate-800 text-sm cursor-pointer hover:text-[#1a5695] transition-colors leading-tight"
                              >
                                {item.lead?.customer_name}
                              </p>

                              <div className="flex items-center gap-1 text-slate-400 text-[11px] mt-0.5">
                                <span className="font-bold">
                                  {item.lead?.contact_number}
                                </span>
                              </div>
                            </div>

                            {/* Colorful Type Badge */}
                            <span
                              className={`
        text-[9px] px-1.5 rounded font-bold uppercase border
        ${
          item.lead?.installation_type === "Residential"
            ? "bg-blue-50 text-blue-600 border-blue-100"
            : item.lead?.installation_type === "Commercial"
              ? "bg-purple-50 text-purple-600 border-purple-100"
              : item.lead?.installation_type === "Industrial"
                ? "bg-amber-50 text-amber-700 border-amber-100"
                : "bg-slate-50 text-slate-400 border-slate-100"
        }
      `}
                            >
                              {item.lead?.installation_type?.substring(0, 3)}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-slate-500 text-xs font-medium max-w-[200px] truncate">
                            {item.lead?.address}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <LeadNote
                            leadId={item.lead?.id ?? item.lead_id}
                            note={item.lead?.notes}
                            customerName={item.lead?.customer_name}
                            onSaved={handleLeadNoteSaved}
                          />
                        </td>
                        <td className="px-6 py-4 font-black text-[#1a5695] text-sm">
                          {(item.lead?.total_capacity / 1000).toFixed(2)} kW
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-[11px] font-bold text-slate-600">
                            {item.registration?.file_generation?.cs_no || "-"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span
                            className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border ${item.registration?.status?.toLowerCase() === "pending" ? "bg-amber-50 text-amber-600 border-amber-100" : "bg-emerald-50 text-emerald-600 border-emerald-100"}`}
                          >
                            {item.registration?.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* PENDING -> PROCESS */}
                            {item.registration?.status?.toLowerCase() ===
                              "pending" && (
                              <button
                                onClick={() => {
                                  setEdit(false);
                                  openRegistrationModal(item);
                                  setCId(item.id);
                                  setLId(item.lead.id);
                                }}
                                className="px-5 py-2.5 rounded-xl font-black text-[10px] uppercase transition-all flex items-center gap-2 shadow-lg bg-[#1a5695] text-white hover:bg-blue-800 shadow-blue-900/10"
                              >
                                <Send size={14} /> Process
                              </button>
                            )}

                            {/* APPROVED -> EDIT & FINALIZE */}
                            {item.registration?.status?.toLowerCase() ===
                              "approved" && (
                              <>
                                {/* Edit Button - Themed Blue Outline/Light */}
                                <button
                                  onClick={() => {
                                    setEdit(true);
                                    openRegistrationModal(item);
                                    setCId(item.id);
                                    setLId(item.lead.id);
                                  }}
                                  className="px-4 py-2.5 rounded-xl font-black text-[10px] uppercase transition-all flex items-center gap-2 border-2 border-[#1a5695] text-[#1a5695] hover:bg-[#1a5695] hover:text-white"
                                >
                                  <PenTool size={14} /> Edit
                                </button>

                                {/* Finalize Button - High Visibility for State Change */}
                                <button
                                  onClick={() => {
                                    setRId(item.registration?.id);
                                    setCId(item.id);
                                    setLId(item.lead?.id);
                                    setIsFinalizeModalOpen(true);
                                    rs1({
                                      inverter_capacity:
                                        item.lead.inverter_capacity,
                                      panel_capacity: (
                                        item.lead.total_capacity / 1000
                                      ).toFixed(2),
                                      panel_qty: item.lead.number_of_panels,
                                      inverter_qty:
                                        item.lead.number_of_inverters,
                                    });
                                  }}
                                  className="px-4 py-2.5 rounded-xl font-black text-[10px] uppercase transition-all flex items-center gap-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-900/10"
                                >
                                  {load ? (
                                    <>
                                      <Loader2 className="animate-spin h-4 w-4" />
                                      Finalizing...
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle size={14} /> Finalize
                                    </>
                                  )}
                                </button>

                                {/* {!item.hasLoan && (
                                  <button
                                    className="group/btn flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-700 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-[#1a5695] hover:text-white transition-all border border-slate-200 shadow-sm"
                                    onClick={() => {
                                      setCId(item.registration?.customer_id);
                                      setIsModalOpen2(true);
                                    }}
                                  >
                                    Loan Required
                                  </button>
                                )} */}
                                {/* {item.hasLoan && (
                                  <button
                                    className="group/btn flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-700 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-[#1a5695] hover:text-white transition-all border border-slate-200 shadow-sm"
                                    onClick={() => {
                                      navigate("/loanstep", {
                                        state: {
                                          customerId:
                                            item.registration?.customer_id,
                                          leadId: item.lead.id,
                                        },
                                      });
                                    }}
                                  >
                                    Go For Loan
                                  </button>
                                )} */}
                              </>
                            )}

                            {/* DONE STATUS */}
                            {item.registration?.status?.toLowerCase() ===
                              "done" && (
                              <button
                                onClick={() => {
                                  setRId(item.registration?.id);
                                  handleDownloadFile(item);
                                }}
                                className="px-4 py-2.5 rounded-xl font-black text-[10px] uppercase transition-all flex items-center gap-2 border border-slate-200 text-[#1a5695] hover:bg-slate-50 hover:border-[#1a5695]/30 shadow-sm"
                              >
                                {dLoad ? (
                                  <>Downloading..... </>
                                ) : (
                                  <>
                                    {" "}
                                    <FileText
                                      size={14}
                                      className="text-[#1a5695]"
                                    />
                                    Download PDF
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              onClick={() => {
                                handleDelete(item);
                              }}
                              className="p-2 bg-blue-50 text-[#1a5695] rounded-xl border border-blue-100"
                            >
                              <Trash2Icon size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    /* NO DATA FOUND STATE */
                    <tr>
                      <td colSpan={7} className="py-24 text-center">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="bg-slate-100 p-4 rounded-full">
                            <Search className="text-slate-400" size={32} />
                          </div>
                          <p className="font-bold text-slate-800 text-sm mt-2">
                            No Records Found
                          </p>
                          <p className="text-slate-400 text-[11px] uppercase tracking-widest">
                            Try adjusting your search or filters
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-white w-full max-w-5xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-300 max-h-[92vh] flex flex-col"
          >
            <div className="bg-[#1a5695] p-6 md:p-8 text-white flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight">
                  Portal Registration
                </h2>
                <p className="text-[10px] opacity-70 font-bold uppercase tracking-widest">
                  Complete Entry for {selectedCustomer?.lead?.customer_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="hover:rotate-90 transition-all p-2 bg-white/10 rounded-xl"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-8 overflow-y-auto space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Registration Number (New Field) */}
                <div className="space-y-1.5">
                  <div className="flex justify-between px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Registration Date
                    </label>
                    {errors.registration_date && (
                      <span className="text-[9px] text-red-500 font-bold uppercase italic">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <ClipboardCheck
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                    />
                    <input
                      {...register("registration_date", { required: true })}
                      type="date"
                      className={`w-full pl-11 pr-4 py-4 border rounded-2xl outline-none transition-all font-bold text-slate-700 text-sm ${errors.registration_date ? "border-red-200 bg-red-50/30" : "border-slate-100 focus:border-[#1a5695]"}`}
                    />
                  </div>
                </div>

                {/* Application Number */}
                <div className="space-y-1.5">
                  <div className="flex justify-between px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Application Number
                    </label>
                    {errors.application_number && (
                      <span className="text-[9px] text-red-500 font-bold uppercase italic">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Hash
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                    />
                    <input
                      {...register("application_number", { required: true })}
                      placeholder="Portal ID"
                      className={`w-full pl-11 pr-4 py-4 border rounded-2xl outline-none transition-all font-bold text-slate-700 text-sm ${errors.application_number ? "border-red-200 bg-red-50/30" : "border-slate-100 focus:border-[#1a5695]"}`}
                    />
                  </div>
                </div>

                {/* Agreement Date */}
                <div className="space-y-1.5">
                  <div className="flex justify-between px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Agreement Date
                    </label>
                    {errors.agreement_date && (
                      <span className="text-[9px] text-red-500 font-bold uppercase italic">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Calendar
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                    />
                    <input
                      {...register("agreement_date", { required: true })}
                      type="date"
                      className={`w-full pl-11 pr-4 py-4 border rounded-2xl outline-none transition-all font-bold text-slate-700 text-sm ${errors.agreement_date ? "border-red-200 bg-red-50/30" : "border-slate-100 focus:border-[#1a5695]"}`}
                    />
                  </div>
                </div>

                {/* Inverter Qty */}
                <div className="space-y-1.5">
                  <div className="flex justify-between px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Inverter Qty
                    </label>
                    {errors.inverter_qty && (
                      <span className="text-[9px] text-red-500 font-bold uppercase italic">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Box
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                    />
                    <input
                      {...register("inverter_qty", { required: true })}
                      type="number"
                      readOnly
                      placeholder="1"
                      className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-400 text-sm cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Inverter Capacity (KW)
                    </label>
                    {errors.inverter_qty && (
                      <span className="text-[9px] text-red-500 font-bold uppercase italic">
                        Required
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Box
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                    />
                    <input
                      {...register("inverter_capacity", { required: true })}
                      type="number"
                      readOnly
                      placeholder="1"
                      className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-400 text-sm cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Panel Qty */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    Fixed Panel Quantity
                  </label>
                  <div className="relative">
                    <Layers
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-200"
                    />
                    <input
                      {...register("panel_qty")}
                      readOnly
                      className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-400 text-sm cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Capacity */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    Capacity (kW)
                  </label>
                  <div className="relative">
                    <Zap
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-200"
                    />
                    <input
                      {...register("total_capacity")}
                      readOnly
                      className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-400 text-sm cursor-not-allowed"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Panel Brand
                  </label>

                  <div className="relative">
                    <Zap
                      size={16}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                    />

                    <select
                      {...register("panel_brand_id", { required: true })}
                      className={`w-full appearance-none rounded-2xl border bg-slate-50 py-4 pl-11 pr-10 text-sm font-bold text-slate-700 outline-none transition-all ${
                        errors.panel_brand_id
                          ? "border-red-200 bg-red-50/30"
                          : "border-slate-100 focus:border-emerald-200 focus:bg-white focus:ring-4 focus:ring-emerald-50"
                      }`}
                      defaultValue=""
                    >
                      <option value="">-- Select Panel Brand --</option>

                      {brands.map((brand) => (
                        <option key={brand.id} value={brand.id}>
                          {brand.name}
                        </option>
                      ))}
                    </select>

                    {/* Dropdown Arrow */}
                    <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                      <ChevronDown size={16} />
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Inverter Brand
                  </label>

                  <div className="relative">
                    <Zap
                      size={16}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                    />

                    <select
                      {...register("inverter_brand_id", { required: true })}
                      className={`w-full appearance-none rounded-2xl border bg-slate-50 py-4 pl-11 pr-10 text-sm font-bold text-slate-700 outline-none transition-all ${
                        errors.inverter_brand_id
                          ? "border-red-200 bg-red-50/30"
                          : "border-slate-100 focus:border-emerald-200 focus:bg-white focus:ring-4 focus:ring-emerald-50"
                      }`}
                      defaultValue=""
                    >
                      <option value="">-- Select Inverter Brand --</option>

                      {brands.map((brand) => (
                        <option key={brand.id} value={brand.id}>
                          {brand.name}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Panel Serials */}
              {/* <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100">
                <h3 className="text-[10px] font-black text-[#1a5695] uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <PenTool size={14} /> Enter{" "}
                  {selectedCustomer?.lead?.number_of_panels} Panel Serial
                  Numbers
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase ml-1">
                        Panel #{index + 1}
                      </label>
                      <input
                        {...register(`panel_serials.${index}.value`, {
                          required: true,
                        })}
                        placeholder={`Serial ${index + 1}`}
                        className={`w-full px-4 py-3 bg-white border rounded-xl font-bold text-xs outline-none focus:border-[#1a5695] transition-all ${errors.panel_serials?.[index] ? "border-red-200 bg-red-50/50" : "border-slate-200 shadow-sm"}`}
                      />
                    </div>
                  ))}
                </div>
              </div> */}

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-5 bg-[#1a5695] text-white rounded-[24px] font-black shadow-xl shadow-blue-900/20 hover:bg-blue-800 transition-all flex items-center justify-center gap-3 uppercase text-xs tracking-widest"
                >
                  {load ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4" />
                      Editing...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={20} /> Complete Portal Entry
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {isModalOpen2 && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden border border-white/20">
            <div className="bg-[#1a5695] p-8 text-white flex justify-between items-center relative">
              <div className="relative z-10">
                <h2 className="text-xl font-black uppercase tracking-tight">
                  Financing Setup
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen2(false)}
                className="relative z-10 p-2 hover:bg-white/10 rounded-full transition-all"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-8">
              <div className="space-y-6">
                <div
                  className={`p-6 rounded-[32px] border transition-all duration-500 ${loanRequired ? "bg-amber-50 border-amber-200" : "bg-emerald-50 border-emerald-200"}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-3 rounded-2xl shadow-sm transition-colors ${loanRequired ? "bg-amber-500 text-white" : "bg-emerald-500 text-white"}`}
                      >
                        {loanRequired ? (
                          <Banknote size={20} />
                        ) : (
                          <CreditCard size={20} />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-800 uppercase">
                          Is Loan Required?
                        </p>
                        <p
                          className={`text-[10px] font-bold uppercase tracking-widest ${loanRequired ? "text-amber-600" : "text-emerald-600"}`}
                        >
                          {loanRequired ? "Financing Needed" : "Direct Payment"}
                        </p>
                      </div>
                    </div>
                    <button
                      // onClick={() => setLoanRequired(!loanRequired)}
                      className={`w-14 h-7 rounded-full transition-all flex items-center px-1.5 ${loanRequired ? "bg-amber-500 justify-end" : "bg-slate-200 justify-start"}`}
                    >
                      <div className="w-4 h-4 bg-white rounded-full shadow-md" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={handleUpdateStatus}
                  disabled={loading2}
                  className="w-full py-4 bg-[#1a5695] text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg hover:bg-[#15467a] transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-70"
                >
                  {loading2 ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4" /> Updating...
                    </>
                  ) : (
                    <>
                      <Check size={16} /> Confirm Selection
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FINALIZE CONFIRMATION MODAL */}
      {isFinalizeModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm text-syne">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-6 pt-6 pb-4">
              <h3 className="text-lg font-black text-slate-800">
                Finalize Registration
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-400">
                Please confirm the loan requirement before completing
                registration.
              </p>
            </div>

            {/* Loan Required Toggle */}
            <div className="px-6 py-5 bg-slate-50 border-y border-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-widest text-slate-700">
                    Loan Required?
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-slate-400">
                    Select whether the customer requires a loan.
                  </p>
                </div>

                <div className="flex items-center p-1 bg-white border border-slate-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => setLoanRequired(true)}
                    className={`px-5 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                      loanRequired === true
                        ? "bg-[#1a5695] text-white shadow-md"
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    Yes
                  </button>

                  <button
                    type="button"
                    onClick={() => setLoanRequired(false)}
                    className={`px-5 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                      loanRequired === false
                        ? "bg-slate-700 text-white shadow-md"
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 p-6">
              <button
                onClick={() => {
                  completeRegistration();
                  // console.log(loanRequired);
                }}
                type="button"
                className="w-full py-4 bg-[#1a5695] text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-lg shadow-blue-900/20 hover:bg-blue-800 transition-all flex items-center justify-center gap-2"
              >
                {load ? "Confirming...." : "Confirm & Mark as Done"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsFinalizeModalOpen(false);
                }}
                className="w-full py-4 bg-white text-slate-400 border border-slate-100 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Registration;

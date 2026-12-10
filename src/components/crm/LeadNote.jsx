import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ClipboardList, Loader2, X } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";

/**
 * Lead note action used across the CRM tables.
 *
 * Shows the note (or "Add note" when empty), the related lead id, and a
 * view/edit popup that persists through PUT /api/leads/updateNote/:leadId.
 */
const LeadNote = ({
  leadId,
  note,
  customerName,
  onSaved,
  widthClass = "w-[150px]",
}) => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(note || "");
  const [draft, setDraft] = useState(note || "");
  const [saving, setSaving] = useState(false);

  const hasLeadId = leadId !== null && leadId !== undefined && leadId !== "";

  useEffect(() => {
    setValue(note || "");
  }, [note, leadId]);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !saving) setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, saving]);

  const openModal = () => {
    setDraft(value);
    setOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setOpen(false);
  };

  const saveNote = async () => {
    const trimmed = draft.trim();

    if (!hasLeadId) {
      toast.error("Lead ID not found for this record");
      return;
    }
    if (!trimmed) {
      toast.error("Note cannot be empty");
      return;
    }
    if (trimmed === value) {
      setOpen(false);
      return;
    }

    try {
      setSaving(true);
      const res = await axios.put(
        `/api/leads/updateNote/${leadId}`,
        { note: trimmed },
        { withCredentials: true },
      );

      if (res.status !== 200 || res.data?.success === false) {
        throw new Error(res.data?.message || "Failed to update note");
      }

      setValue(trimmed);
      onSaved?.(leadId, trimmed);
      toast.success("Note saved successfully");
      setOpen(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || "Failed to save note",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex min-w-0 items-center justify-center">
        <button
          type="button"
          onClick={openModal}
          title={value || "Add note"}
          className={`flex h-8 ${widthClass} max-w-full items-center gap-1.5 rounded-lg border px-2.5 text-left transition-all ${
            value
              ? "border-blue-200 bg-blue-50 text-blue-700 hover:border-blue-300 hover:bg-blue-100"
              : "border-slate-200 bg-slate-50 text-slate-400 hover:border-blue-300 hover:text-blue-500"
          }`}
        >
          <ClipboardList size={13} className="shrink-0" />
          <span className="min-w-0 flex-1 truncate text-[11px] font-semibold">
            {value || "Add note"}
          </span>
        </button>
      </div>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <div className="w-full max-w-md overflow-hidden rounded-[32px] bg-white shadow-2xl animate-in zoom-in duration-200">
              <div className="flex items-center justify-between bg-[#1a5695] p-5 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                    <ClipboardList size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold uppercase tracking-tight">
                      Note
                    </h2>
                    <p className="text-[11px] font-bold text-white/80">
                      {customerName || "Lead"}
                      {hasLeadId ? ` • #${leadId}` : ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-full p-2 transition-colors hover:bg-white/10 disabled:opacity-50"
                  aria-label="Close note"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4 p-6">
                <div className="space-y-1">
                  <label className="ml-1 flex items-center gap-1 text-[10px] font-bold uppercase text-slate-400">
                    <ClipboardList size={10} /> Note
                  </label>
                  <textarea
                    rows="5"
                    autoFocus
                    placeholder="Write a note..."
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition-all focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 font-bold text-slate-500 transition-all hover:bg-slate-50 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveNote}
                    disabled={saving || !draft.trim()}
                    className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-[#1a5695] px-4 py-3 text-[11px] font-black uppercase tracking-wider text-white shadow-lg transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check size={16} />
                        Save
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default LeadNote;

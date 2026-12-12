import { createElement, useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import {
  ArrowRight,
  Loader2,
  Layers,
  FileText,
  IndianRupee,
  Package,
  Download,
  MessageCircle,
  Calculator,
  Check,
  Grid2X2,
  SlidersHorizontal,
  UserRound,
  Zap,
  AlertCircle,
  ArrowDown,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "../ui/Button";
import { Field as CrmField, Select } from "../ui/Field";
import { downloadBillOfMaterialsPDF } from "../../utils/pdfUtils";

// =========================================================
// HELPERS
// =========================================================
const normalizeWaNumber = (value) => {
  let n = String(value || "")
    .replace(/\D/g, "")
    .replace(/^0+/, "");
  if (n.length === 10) n = "91" + n; // default to India
  return n;
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const formatCurrency = (val) => currencyFormatter.format(Number(val) || 0);

const PREVIEW_DEBOUNCE_MS = 1200;
const PREVIEW_PDF_SCALE = 1.5;

let pdfLibsPromise;
const loadPdfLibs = () => {
  if (!pdfLibsPromise) {
    pdfLibsPromise = Promise.all([
      import("html2canvas-pro"),
      import("jspdf"),
    ])
      .then(([html2canvasModule, jspdfModule]) => ({
        html2canvas: html2canvasModule.default,
        jsPDF: jspdfModule.jsPDF,
      }))
      .catch((error) => {
        pdfLibsPromise = undefined;
        throw error;
      });
  }
  return pdfLibsPromise;
};

const isMobile = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && window.innerWidth < 1024);

const groupItemsByCategory = (items = []) =>
  items.reduce((groups, item) => {
    const category = item.type || "OTHER";
    if (!groups[category]) groups[category] = [];
    groups[category].push(item);
    return groups;
  }, {});

// Downsamples the canvas and checks whether every pixel is blank (white or
// fully transparent). Some browsers — mainly WebKit/iOS — render a fully
// blank canvas when html2canvas clones a `position: fixed` element parked
// off-screen.
const isCanvasBlank = (canvas) => {
  try {
    const probe = document.createElement("canvas");
    probe.width = 120;
    probe.height = Math.max(
      1,
      Math.round((canvas.height / canvas.width) * 120),
    );
    const ctx = probe.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(canvas, 0, 0, probe.width, probe.height);
    const { data } = ctx.getImageData(0, 0, probe.width, probe.height);
    for (let i = 0; i < data.length; i += 4) {
      const hasInk =
        data[i + 3] > 10 &&
        (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245);
      if (hasInk) return false;
    }
    return true;
  } catch {
    // If pixels cannot be read (tainted canvas), assume content is fine.
    return false;
  }
};

// Captures the A4 template. The live template is parked off-screen
// (position: fixed, left: -10000px). It is brought on-screen ONLY inside the
// cloned document that html2canvas renders, so the visible page never flashes.
const captureTemplate = (el, html2canvas, scale = 2, signal) =>
  html2canvas(el, {
    scale,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
    scrollX: 0,
    scrollY: 0,
    windowWidth: 794,
    signal,
    // html2canvas clones the whole document. The app lives inside #root, so
    // skipping it avoids cloning the entire leads table / sidebar on every
    // preview render. The A4 template is portaled to <body>, outside #root.
    ignoreElements: (element) => element.id === "root",
    onclone: (clonedDoc) => {
      const wrapper = clonedDoc.querySelector(".pdf-wrapper");
      if (wrapper) {
        wrapper.style.left = "0px";
        wrapper.style.top = "0px";
        wrapper.style.zIndex = "-1";
      }
    },
  });

const noSpinner =
  "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

const Field = ({
  label,
  className = "",
  fieldClassName = "",
  prefix,
  suffix,
  hint,
  readOnly = false,
  ...props
}) => {
  const id = useId();
  const describedBy = [
    (prefix || suffix) && `${id}-unit`,
    hint && `${id}-hint`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <CrmField id={id} label={label} required={props.required} className={fieldClassName}>
      <div className={`crm-input-wrap ${prefix ? "has-icon" : ""}`}>
        {prefix && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex w-9 items-center justify-center text-sm text-slate-500">
            {prefix}
          </span>
        )}
        <input
          {...props}
          id={id}
          aria-describedby={describedBy || undefined}
          readOnly={readOnly}
          className={`crm-input ${suffix ? "pr-12!" : ""} ${className}`}
        />
        {suffix && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-slate-500">
            {suffix}
          </span>
        )}
      </div>
      {(prefix || suffix) && (
        <span id={`${id}-unit`} className="sr-only">
          {prefix}
          {suffix}
        </span>
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-slate-600 tabular-nums">
          {hint}
        </p>
      )}
    </CrmField>
  );
};

const EstimationSection = ({ id, number, title, description, children }) => (
  <section
    id={id}
    tabIndex={-1}
    className="crm-surface scroll-mt-24 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--crm-primary)"
  >
    <div className="flex items-center gap-3 rounded-t-2xl border-b border-slate-100 bg-slate-50/70 px-4 py-4 @md:px-6">
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl border border-blue-100 bg-blue-50/60 text-xs font-extrabold text-(--crm-primary) tabular-nums">
        {number}
      </span>
      <div>
        <h3 className="font-display text-lg leading-tight font-semibold text-(--crm-ink)">{title}</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-(--crm-muted)">{description}</p>
      </div>
    </div>
    <div className="min-w-0 px-4 py-5 @md:px-6 @md:py-6">{children}</div>
  </section>
);

// =========================================================
// COMPONENT
// =========================================================
const EstimationPanel = ({
  initialData,
  initialProfit = 0,
  initialDiscount = 0,
  initialDealerCost = 0,
  onResultChange,
  onExtraStateChange,
  onRegisterActions,
  showDownload = true,
  downloadButtonOnly = false,
  showHeading = true,
}) => {
  const printRef = useRef(null);
  const sectionId = useId();
  const [activeSection, setActiveSection] = useState("customer");
  const [calculationError, setCalculationError] = useState("");

  const [inverterRate, setInverterRate] = useState(0);
  const [profitPerKw, setProfitPerKw] = useState(initialProfit);
  const [discountPerKw, setDiscountPerKw] = useState(initialDiscount);
  const [dealerCost, setDealerCost] = useState(initialDealerCost);
  const [profitAfterDis, setProfitAfterDis] = useState(0);
  const [materialCost, setMaterialCost] = useState(0);
  const [subsidyAmount, setSubsidyAmount] = useState(0);

  const [phaseId, setPhaseId] = useState(1);
  const [phaseTypes, setPhaseTypes] = useState([]);
  const [inputData, setInputData] = useState({
    panel_qty: 0,
    panel_wattage: 0,
    panel_rate_per_watt: 0,
    inverter_wattage: 0,
    customer_name: "",
    customer_address: "",
    customer_mobile: "+91 ",
    panel_brand: "",
    inverter_brand: "",
    customer_type: "Residential",
    dealer_cost: 0,
  });

  const totalKw = (inputData.panel_wattage * inputData.panel_qty) / 1000;
  const [estimationResult, setEstimationResult] = useState(null);
  const [calculatedFrom, setCalculatedFrom] = useState(null);
  const materialsNeedUpdate =
    calculatedFrom &&
    (Object.keys(inputData).some(
      (key) => !Object.is(calculatedFrom.inputData[key], inputData[key]),
    ) ||
      String(calculatedFrom.phaseId) !== String(phaseId));
  const [loading, setLoading] = useState(false);
  const [sendingWa, setSendingWa] = useState(false);
  const [bomPdfLoading, setBomPdfLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);

  // Preview generation is serialized: only one html2canvas/jsPDF run at a
  // time, and stale runs never replace a newer preview.
  const previewTimerRef = useRef(null);
  const previewRequestRef = useRef(0);
  const previewQueueRef = useRef(Promise.resolve());
  const previewUrlRef = useRef("");
  const previewAbortRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(previewTimerRef.current);
      previewAbortRef.current?.abort();
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    };
  }, []);

  // =========================================================
  // SEED FROM PROPS
  // =========================================================
  useEffect(() => {
    if (!initialData) return;
    setInputData((prev) => ({ ...prev, ...initialData }));
  }, [initialData]);

  useEffect(() => setProfitPerKw(initialProfit || 0), [initialProfit]);
  useEffect(() => setDiscountPerKw(initialDiscount || 0), [initialDiscount]);
  useEffect(() => setDealerCost(initialDealerCost || 0), [initialDealerCost]);

  const getPhaseTypes = async () => {
    try {
      const res = await axios.get("/api/estimation/getAllPhaseTypes", {
        withCredentials: true,
      });
      if (res.data?.success) {
        setPhaseTypes(res.data.data || []);
      }
    } catch {
      toast.error("Failed to load phase types");
    }
  };

  useEffect(() => {
    getPhaseTypes();
  }, []);

  // =========================================================
  // NOTIFY PARENT
  // =========================================================
  useEffect(() => {
    onExtraStateChange?.({
      profitPerKw,
      discountPerKw,
      dealerCost,
      inverterRate,
    });
  }, [profitPerKw, discountPerKw, dealerCost, inverterRate]);

  useEffect(() => {
    onResultChange?.(estimationResult);
  }, [estimationResult]);

  // =========================================================
  // DERIVED NUMBERS (single source of truth for UI + PDF)
  // =========================================================
  const kw =
    (Number(inputData.panel_qty) * Number(inputData.panel_wattage)) / 1000 || 0;
  const grandTotalBase = Number(estimationResult?.grand_total) || 0;
  const subsidy = Number(subsidyAmount) || 0;
  const dealerTotal = kw * (Number(dealerCost) || 0);
  const profitTotal = kw * (Number(profitPerKw) || 0);
  const discountTotal = kw * (Number(discountPerKw) || 0);

  const grandTotalWithDealer = grandTotalBase + dealerTotal; // shown in the on-screen cards
  const grossCost = grandTotalBase + profitTotal + dealerTotal; // total system cost
  const payable = grossCost - discountTotal; // after discount
  const netCost = payable - subsidy; // after subsidy

  const pricingTotal = materialCost + profitAfterDis + dealerCost * totalKw;
  const afterSubsidyTotal = pricingTotal - subsidyAmount;

  const selectedPhaseName =
    phaseTypes.find((phase) => String(phase.id) === String(phaseId))?.name ||
    {
      1: "Residential - 1 Phase",
      2: "Residential - 3 Phase",
      3: "Commercial - 1 Phase",
      4: "Commercial - 3 Phase",
    }[String(phaseId)] ||
    `Phase ${phaseId}`;

  // =========================================================
  // HANDLERS
  // =========================================================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInputData((prev) => ({
      ...prev,
      [name]:
        name.includes("name") ||
        name.includes("address") ||
        name.includes("panel_brand") ||
        name.includes("inverter_brand") ||
        name.includes("customer_type") ||
        name.includes("mobile")
          ? value
          : value === ""
            ? ""
            : Number(value),
    }));
  };

  const handleGenerateEstimation = async (e) => {
    e.preventDefault();
    setCalculationError("");
    setLoading(true);

    try {
      const response = await axios.post(
        `/api/estimation/generateEstimation/${phaseId}`,
        inputData,
      );
      if (response.data?.success) {
        setEstimationResult(response.data.data);
        setCalculatedFrom({ inputData, phaseId });
        response.data.data.items?.forEach((i) => {
          if (i.name === "INVERTER") setInverterRate(i.price);
        });
        setSubsidyAmount(response.data.data.subsidy_amount);
        setMaterialCost(response.data.data.grand_total);
      } else {
        setCalculationError("The estimate could not be calculated. Check the system details and try again.");
      }
    } catch (error) {
      console.error("API Error:", error);
      setCalculationError(
        error.response
          ? "The estimator could not complete the request. Check the project details and try again."
          : "Could not reach the estimator. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------- Build a PDF blob from the A4 template ----------
  const buildPdfBlob = useCallback(async ({ scale = 2, signal } = {}) => {
    const el = printRef.current;
    if (!el) throw new Error("Estimate template not ready");

    const { html2canvas, jsPDF } = await loadPdfLibs();

    if (document.fonts?.ready) await document.fonts.ready;

    let canvas = await captureTemplate(el, html2canvas, scale, signal);
    let blank = !canvas.width || !canvas.height || isCanvasBlank(canvas);

    // Blank-capture fallback (WebKit/iOS + some mobile browsers): briefly
    // bring the REAL template on-screen behind the page content and capture
    // again. Styles are always restored.
    if (blank) {
      const wrapper = el.closest(".pdf-wrapper") || el.parentElement;
      const prevStyle = wrapper?.getAttribute("style") || "";
      try {
        if (wrapper) {
          wrapper.style.left = "0px";
          wrapper.style.top = "0px";
          wrapper.style.zIndex = "-1";
        }
        canvas = await captureTemplate(el, html2canvas, scale, signal);
      } finally {
        if (wrapper) wrapper.setAttribute("style", prevStyle);
      }
      blank = !canvas.width || !canvas.height || isCanvasBlank(canvas);
    }

    // Never share a blank document — fail loudly instead.
    if (blank) {
      throw new Error(
        "Could not render the estimate. Please use the Download button or try a different browser.",
      );
    }

    const pdf = new jsPDF("p", "mm", "a4");
    const pageW = pdf.internal.pageSize.getWidth(); // 210
    const pageH = pdf.internal.pageSize.getHeight(); // 297

    // Fit to one A4 page keeping the real aspect ratio (no stretching)
    const ratio = canvas.height / canvas.width;
    let w = pageW;
    let h = pageW * ratio;
    if (h > pageH) {
      h = pageH;
      w = pageH / ratio;
    }
    const x = (pageW - w) / 2;

    pdf.addImage(
      canvas.toDataURL("image/jpeg", 0.92),
      "JPEG",
      x,
      0,
      w,
      h,
      undefined,
      "FAST",
    );

    return pdf.output("blob");
  }, []);

  const handleDownloadPDF = useCallback(async () => {
    if (!printRef.current) return;

    const fileName =
      `${inputData.customer_name} ${inputData.panel_brand} ${kw} KW`
        .replace(/[\\/:*?"<>|]/g, "_")
        .trim() + ".pdf";

    // Mobile: use the html2canvas/jsPDF blob instead of window.print()
    if (isMobile()) {
      try {
        const blob = await buildPdfBlob();
        const file = new File([blob], fileName, { type: "application/pdf" });

        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: fileName });
          return;
        }

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      } catch (err) {
        if (err?.name !== "AbortError")
          toast.error(err.message || "Failed to create PDF");
      }
      return;
    }

    // Desktop: keep the existing print flow
    const previousTitle = document.title;
    document.title = fileName.replace(/\.pdf$/, "");
    document.body.classList.add("printing");
    const handleAfterPrint = () => {
      document.body.classList.remove("printing");
      document.title = previousTitle;
      window.removeEventListener("afterprint", handleAfterPrint);
    };
    window.addEventListener("afterprint", handleAfterPrint);
    window.print();
  }, [buildPdfBlob, inputData.customer_name, inputData.panel_brand, kw]);

  // ---------- Download the calculated bill of materials as a PDF ----------
  const handleDownloadBOM = useCallback(async () => {
    if (!estimationResult?.items?.length) {
      toast.error("Please calculate the bill of materials first");
      return;
    }

    try {
      setBomPdfLoading(true);
      await new Promise((resolve) => requestAnimationFrame(resolve));

      downloadBillOfMaterialsPDF({
        estimation: estimationResult,
        inputData,
        phaseName: selectedPhaseName,
        dealerCost,
        subsidy: subsidyAmount,
      });

      toast.success("PDF downloaded successfully");
    } catch (error) {
      console.error("BOM PDF download failed:", error);
      toast.error(error.message || "Failed to download PDF");
    } finally {
      setBomPdfLoading(false);
    }
  }, [
    estimationResult,
    inputData,
    selectedPhaseName,
    dealerCost,
    subsidyAmount,
  ]);

  // ---------- Browser print (Download button) ----------

  useEffect(() => {
    onRegisterActions?.({ downloadPdf: handleDownloadPDF });
  }, [handleDownloadPDF]);

  // ---------- Send on WhatsApp ----------
  const handleShareWhatsApp = async () => {
    if (!estimationResult || !printRef.current) {
      toast.error("Please generate the estimation first");
      return;
    }

    const raw = normalizeWaNumber(inputData.customer_mobile);
    if (raw.length < 11 || raw.length > 15) {
      toast.error(
        "Enter a valid WhatsApp number (10 digits or with country code)",
      );
      return;
    }

    setSendingWa(true);
    try {
      const pdfBlob = await buildPdfBlob();

      const safeName =
        (inputData.customer_name || "Estimation")
          .replace(/[\\/:*?"<>|]/g, "_")
          .trim() || "Estimation";

      const formData = new FormData();
      formData.append("number", raw);
      formData.append(
        "caption",
        `Hello ${inputData.customer_name},\n\nPlease find your solar estimation attached.\n\n— BHSQUARE SOLAR`,
      );
      formData.append("pdf", pdfBlob, `${safeName}.pdf`);

      // Do NOT set Content-Type manually: the browser adds the boundary.
      const res = await axios.post("/api/whatsapp/share-pdf", formData, {
        withCredentials: true,
      });

      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to send");
      }

      const recipient = res.data?.data?.number || raw;
      const kind = res.data?.data?.sentAs === "link" ? "PDF link" : "PDF attachment";
      toast.info(`${kind} submitted for +${recipient}. WhatsApp delivery is not confirmed.`);
    } catch (error) {
      console.error("Share WhatsApp error:", error);
      toast.error(
        error.response?.data?.message || error.message || "Failed to share PDF",
      );
    } finally {
      setSendingWa(false);
    }
  };

  // ---------- Auto preview: build the PDF whenever the estimate changes ----------
  // Runs are serialized through a promise queue and stale runs are discarded,
  // so fast typing can never start several html2canvas captures at once.
  const enqueuePreview = useCallback(
    (requestId, signal) => {
      previewQueueRef.current = previewQueueRef.current
        .catch(() => {})
        .then(async () => {
          if (
            signal?.aborted ||
            !mountedRef.current ||
            requestId !== previewRequestRef.current
          ) {
            return;
          }

          setPreviewLoading(true);
          try {
            const blob = await buildPdfBlob({ scale: PREVIEW_PDF_SCALE, signal });
            if (
              signal?.aborted ||
              !mountedRef.current ||
              requestId !== previewRequestRef.current
            ) {
              return;
            }

            const url = URL.createObjectURL(blob);
            if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
            previewUrlRef.current = url;
            setPreviewUrl(url);
          } catch (err) {
            if (err?.name === "AbortError") return;
            if (mountedRef.current && requestId === previewRequestRef.current) {
              toast.error(err?.message || "Failed to create preview");
            }
          } finally {
            if (mountedRef.current && requestId === previewRequestRef.current) {
              setPreviewLoading(false);
            }
          }
        });
    },
    [buildPdfBlob],
  );

  useEffect(() => {
    if (!estimationResult) {
      previewRequestRef.current += 1;
      previewAbortRef.current?.abort();
      clearTimeout(previewTimerRef.current);
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
      setPreviewUrl("");
      setPreviewLoading(false);
      return;
    }

    const requestId = ++previewRequestRef.current;

    // Cancel the currently running capture as soon as the form changes again.
    // html2canvas-pro supports AbortSignal, so stale work stops instead of
    // continuing to block the main thread.
    previewAbortRef.current?.abort();
    const controller = new AbortController();
    previewAbortRef.current = controller;

    setPreviewLoading(true);

    clearTimeout(previewTimerRef.current);
    previewTimerRef.current = setTimeout(() => {
      enqueuePreview(requestId, controller.signal);
    }, PREVIEW_DEBOUNCE_MS);

    return () => {
      clearTimeout(previewTimerRef.current);
      controller.abort();
    };
  }, [
    estimationResult,
    inputData.customer_name,
    inputData.panel_brand,
    inputData.inverter_brand,
    inputData.inverter_wattage,
    inputData.customer_type,
    profitPerKw,
    discountPerKw,
    dealerCost,
    subsidyAmount,
    enqueuePreview,
  ]);

  // =========================================================
  // RENDER
  // =========================================================
  return (
    <>
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 0; }
          html, body {
            width: 210mm !important; min-width: 210mm !important;
            margin: 0 !important; padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body.printing .no-print, body.printing .print\\:hidden { display: none !important; }
          /* The whole app shell (min-h-screen wrapper, sidebar, etc.) must
             collapse during print — otherwise it occupies a full blank page
             and pushes the A4 template to page 2. The template itself is
             portaled to <body>, outside #root, so it still prints. */
          body.printing #root { display: none !important; }
          body.printing .pdf-wrapper {
            position: static !important;
            left: auto !important;
            top: auto !important;
            width: auto !important;
            display: block !important;
          }
          body.printing .print-page {
            display: block !important;
            width: 210mm !important; height: 297mm !important; min-height: 0 !important;
            margin: 0 !important; padding: 0 !important;
            overflow: hidden !important;
          }
        }
      `}</style>

      {/* ======================= FORM ======================= */}
      <div className="@container min-w-0 print:hidden">
        {showHeading && (
          <h2 className="mb-4 font-display text-2xl font-semibold tracking-tight text-(--crm-ink)">
            System Estimation Calculator
          </h2>
        )}

        <nav aria-label="Jump to estimate section" className="crm-surface mb-5 grid grid-cols-2 gap-1 rounded-2xl p-1.5 @xl:grid-cols-4">
          {[
            ["customer", "Customer", UserRound],
            ["system", "System", Grid2X2],
            ["pricing", "Pricing", SlidersHorizontal],
            ["summary", "Summary", Calculator],
          ].map(([section, label, icon]) => (
            <a
              key={section}
              href={`#${sectionId}-${section}`}
              onClick={() => setActiveSection(section)}
              aria-current={activeSection === section ? "location" : undefined}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-2.5 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 hover:text-(--crm-primary) focus-visible:outline-2 focus-visible:outline-(--crm-primary) aria-[current=location]:bg-blue-50 aria-[current=location]:text-(--crm-primary) aria-[current=location]:ring-1 aria-[current=location]:ring-inset aria-[current=location]:ring-blue-100"
            >
              {createElement(icon, { size: 14, "aria-hidden": true })}
              {label}
            </a>
          ))}
        </nav>

        <form
          onSubmit={handleGenerateEstimation}
          onFocus={(event) => {
            const region = event.target.closest("section[id], aside[id]");
            if (region?.id.startsWith(`${sectionId}-`)) {
              setActiveSection(region.id.slice(sectionId.length + 1));
            }
          }}
          className="grid items-start gap-5 @5xl:grid-cols-[minmax(0,1fr)_20rem]"
        >
          <div className="min-w-0 space-y-4">
          {/* Customer Details */}
          <EstimationSection
            id={`${sectionId}-customer`}
            number="01"
            title="Customer details"
            description="Contact details and connection type."
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-4 @xl:grid-cols-2">
              <Field
                label="Customer Name"
                type="text"
                name="customer_name"
                placeholder="Full name"
                autoComplete="name"
                value={inputData.customer_name}
                onChange={handleInputChange}
              />
              <Field
                label="Customer Mobile"
                type="text"
                inputMode="tel"
                name="customer_mobile"
                autoComplete="tel"
                value={inputData.customer_mobile}
                onChange={handleInputChange}
              />
              <Select
                id={`${sectionId}-customer-type`}
                label="Customer Type"
                name="customer_type"
                required
                value={inputData.customer_type}
                onChange={handleInputChange}
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
              </Select>
              <Select
                id={`${sectionId}-phase-type`}
                label="Phase Type"
                name="phase_type"
                required
                onChange={(e) => {
                  setPhaseId(e.target.value);
                }}
              >
                {phaseTypes.length > 0 ? (
                  phaseTypes.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value={1}>Residential 1 Phase</option>
                    <option value={2}>Residential 3 Phase</option>
                    <option value={3}>Commercial 1 Phase</option>
                    <option value={4}>Commercial 3 Phase</option>
                  </>
                )}
              </Select>
              <Field
                label="Customer Address"
                fieldClassName="@xl:col-span-2"
                type="text"
                name="customer_address"
                placeholder="Street address, city, PIN code"
                autoComplete="street-address"
                value={inputData.customer_address}
                onChange={handleInputChange}
              />
            </div>
          </EstimationSection>

          {/* Panel Details */}
          <EstimationSection
            id={`${sectionId}-system`}
            number="02"
            title="System configuration"
            description="Specify the solar array and inverter."
          >
            <h4 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-(--crm-ink)">
              <Grid2X2 size={14} aria-hidden="true" className="text-(--crm-primary)" />
              Solar panels
            </h4>
            <div className="grid grid-cols-1 gap-x-5 gap-y-4 @xl:grid-cols-2">
              <Field
                label="Panel Brand"
                className="uppercase"
                type="text"
                name="panel_brand"
                placeholder="Enter module brand"
                required
                value={inputData.panel_brand}
                onChange={handleInputChange}
              />
              <Field
                label="Panel Wattage"
                suffix="Wp"
                type="text"
                inputMode="numeric"
                name="panel_wattage"
                required
                value={inputData.panel_wattage}
                onChange={handleInputChange}
              />
              <Field
                label="Panel Quantity"
                suffix="Pcs"
                type="text"
                inputMode="numeric"
                name="panel_qty"
                required
                value={inputData.panel_qty}
                onChange={handleInputChange}
              />
              <Field
                label="Rate Per Watt"
                prefix="₹"
                suffix="/W"
                type="number"
                className={noSpinner}
                name="panel_rate_per_watt"
                required
                value={inputData.panel_rate_per_watt}
                onChange={handleInputChange}
              />
            </div>
            <h4 className="mt-6 mb-3 flex items-center gap-2 border-t border-slate-100 pt-5 font-display text-sm font-semibold text-(--crm-ink)">
              <Zap size={14} aria-hidden="true" className="text-(--crm-primary)" />
              Inverter
            </h4>
            <div className="grid grid-cols-1 gap-x-5 gap-y-4 @xl:grid-cols-2 @3xl:grid-cols-3">
              <Field
                label="Inverter Brand"
                className="uppercase"
                type="text"
                name="inverter_brand"
                placeholder="Enter inverter brand"
                required
                value={inputData.inverter_brand}
                onChange={handleInputChange}
              />
              <Field
                label="Inverter Wattage"
                suffix="kW"
                type="number"
                className={noSpinner}
                name="inverter_wattage"
                required
                value={inputData.inverter_wattage}
                onChange={handleInputChange}
              />
              <Field
                label="Inverter Rate"
                prefix="₹"
                type="text"
                readOnly
                value={formatCurrency(inverterRate)}
                hint="Set when you calculate materials."
              />
            </div>
          </EstimationSection>

          {/* Pricing */}
          <EstimationSection
            id={`${sectionId}-pricing`}
            number="03"
            title="Pricing adjustments"
            description="Profit, discount, dealer cost, and subsidy."
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-4 @xl:grid-cols-2">
              <Field
                label="Profit Per kW"
                prefix="₹"
                suffix="/kW"
                type="text"
                inputMode="numeric"
                value={profitPerKw}
                onChange={(e) => {
                  const newProfit = Number(e.target.value);
                  setProfitPerKw(newProfit);

                  const kw = Number(totalKw) || 0;
                  const disc = Number(discountPerKw) || 0;
                  setProfitAfterDis(kw * newProfit - kw * disc);
                }}
                hint={`₹${formatCurrency(profitPerKw)}/kW × ${Number(
                  kw.toFixed(2),
                )} kW = ₹${formatCurrency(Number(profitPerKw) * kw)}`}
              />
              <Field
                label="Discount Per kW"
                prefix="₹"
                suffix="/kW"
                type="text"
                inputMode="numeric"
                value={discountPerKw}
                onChange={(e) => {
                  const newDiscount = Number(e.target.value);
                  setDiscountPerKw(newDiscount);

                  const kw = Number(totalKw) || 0;
                  const profit = Number(profitPerKw) || 0;
                  setProfitAfterDis(kw * profit - kw * newDiscount);
                }}
                hint={`₹${formatCurrency(discountPerKw)}/kW × ${Number(
                  kw.toFixed(2),
                )} kW = ₹${formatCurrency(Number(discountPerKw) * kw)}`}
              />
              <Field
                label="Dealer Cost"
                prefix="₹"
                suffix="/kW"
                type="text"
                inputMode="numeric"
                value={dealerCost}
                onChange={(e) => setDealerCost(e.target.value)}
                hint={`₹${formatCurrency(dealerCost)}/kW × ${Number(
                  kw.toFixed(2),
                )} kW = ₹${formatCurrency((Number(dealerCost) || 0) * kw)}`}
              />
              <Field
                label="Subsidy"
                prefix="₹"
                type="text"
                inputMode="decimal"
                value={subsidyAmount}
                onChange={(e) => {
                  setSubsidyAmount(e.target.value);
                }}
                hint={`₹${formatCurrency(
                  kw > 0 ? subsidy / kw : 0,
                )}/kW × ${Number(kw.toFixed(2))} kW = ₹${formatCurrency(
                  subsidy,
                )}`}
              />
            </div>

          </EstimationSection>
          </div>

          <aside id={`${sectionId}-summary`} tabIndex={-1} aria-label="Estimate summary" className="crm-surface min-w-0 scroll-mt-24 overflow-hidden rounded-[1.25rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--crm-primary) @5xl:sticky @5xl:top-20">
            <div className="border-t-[3px] border-(--crm-accent) bg-linear-to-br from-(--crm-primary-deep) to-[#174f85] px-5 py-5 text-white">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold">Estimate summary</h3>
                <span role="status" className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-bold text-blue-50">
                  {estimationResult && !materialsNeedUpdate && <Check size={12} aria-hidden="true" />}
                  {materialsNeedUpdate ? "Recalculate" : estimationResult ? "Materials calculated" : "Draft"}
                </span>
              </div>
              <dl>
                <dt className="text-xs font-semibold text-blue-100">System capacity</dt>
                <dd className="mt-1 font-display text-4xl leading-none font-semibold tracking-tight tabular-nums">
                  {Number(kw.toFixed(2))} <span className="text-base font-medium text-blue-100">kW</span>
                </dd>
              </dl>
              <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-2 border-t border-white/20 pt-4">
                <div className="rounded-lg bg-white/10 p-2.5">
                  <span className="flex items-center gap-1.5 text-[11px] text-blue-100">
                    <Grid2X2 size={13} aria-hidden="true" /> Array
                  </span>
                  <p className="mt-1 text-xs font-semibold tabular-nums">
                    {inputData.panel_qty || 0} × {inputData.panel_wattage || 0} Wp
                  </p>
                </div>
                <ArrowRight size={13} aria-hidden="true" className="self-center text-blue-200" />
                <div className="rounded-lg bg-white/10 p-2.5">
                  <span className="flex items-center gap-1.5 text-[11px] text-blue-100">
                    <Zap size={13} aria-hidden="true" /> Inverter
                  </span>
                  <p className="mt-1 text-xs font-semibold tabular-nums">
                    {inputData.inverter_wattage || 0} kW
                  </p>
                </div>
              </div>
            </div>

            <div className="px-5 pt-2">
              <dl className="divide-y divide-slate-100">
                {[
                  ["Total profit after discount", profitAfterDis],
                  ["Material cost", materialCost],
                  ["Total before subsidy", pricingTotal],
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 py-2.5 text-sm">
                    <dt className="text-slate-600">{label}</dt>
                    <dd className="text-right font-semibold text-slate-900 tabular-nums">
                      ₹{formatCurrency(value)}
                    </dd>
                  </div>
                ))}
                <div className="py-4">
                  <dt className="text-xs font-bold text-slate-600">Total after subsidy</dt>
                  <dd className="mt-1 font-display text-3xl leading-tight font-semibold tracking-tight break-words text-(--crm-primary-deep) tabular-nums">
                    ₹{formatCurrency(afterSubsidyTotal)}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4">
              {calculationError ? (
                <p role="alert" className="mb-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs leading-relaxed text-rose-800">
                  <AlertCircle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                  {calculationError}
                </p>
              ) : (!estimationResult || materialsNeedUpdate) && (
                <p className="mb-3 text-xs leading-relaxed text-(--crm-muted)">
                  {materialsNeedUpdate
                    ? "Project details changed. Recalculate to refresh the material costs."
                    : "Calculate to include material costs in the estimate."}
                </p>
              )}
              <Button block type="submit" loading={loading} trailingIcon={ArrowRight}>
                {loading ? "Calculating…" : "Calculate Bill of Materials"}
              </Button>
              {!!estimationResult?.items?.length && (
                <>
                  <Button
                    block
                    variant="secondary"
                    icon={Download}
                    loading={bomPdfLoading}
                    disabled={loading}
                    onClick={handleDownloadBOM}
                    className="mt-2"
                  >
                    {bomPdfLoading ? "Generating PDF…" : "Download PDF"}
                  </Button>
                  <a
                    href={`#${sectionId}-materials`}
                    className="mt-2 flex min-h-10 items-center justify-center gap-2 rounded-lg text-xs font-bold text-(--crm-primary) hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-(--crm-primary)"
                  >
                    View materials breakdown <ArrowDown size={14} aria-hidden="true" />
                  </a>
                </>
              )}
            </div>
          </aside>
        </form>

        {/* Itemized Table */}
        {estimationResult?.items?.length > 0 && (
          <section id={`${sectionId}-materials`} tabIndex={-1} className="mt-7 scroll-mt-24 space-y-5 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--crm-primary)">
            <h3 className="font-display text-xl font-semibold text-(--crm-ink)">Materials breakdown</h3>
            {Object.entries(groupItemsByCategory(estimationResult.items)).map(
              ([category, items]) => {
                const categorySubtotal = items.reduce(
                  (s, i) => s + (Number(i.qty) || 1) * (Number(i.price) || 0),
                  0,
                );
                const categoryGST = items.reduce((s, i) => {
                  const q = Number(i.qty) || 1;
                  const p = Number(i.price) || 0;
                  const st = q * p;
                  return (
                    s +
                    (Number(i.gst_amount) || (st * (Number(i.gst) || 0)) / 100)
                  );
                }, 0);
                const categoryTotal = categorySubtotal + categoryGST;

                return (
                  <div
                    key={category}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
                  >
                    <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-200">
                      <div>
                        <h3 className="text-sm font-black text-[#1a5695] uppercase tracking-wider">
                          {category.replaceAll("_", " ")}
                        </h3>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                          {items.length} Item{items.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          Category Total
                        </p>
                        <p className="text-sm font-black text-emerald-700">
                          ₹{formatCurrency(categoryTotal)}
                        </p>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-white border-b border-slate-200">
                          <tr>
                            {[
                              ["No.", "w-14 text-center"],
                              ["Product", ""],
                              ["Qty", "text-center"],
                              ["Unit Price", ""],
                              ["Subtotal", ""],
                              ["GST %", "text-center"],
                              ["GST Amount", ""],
                              ["Total", ""],
                            ].map(([h, cls]) => (
                              <th
                                key={h}
                                className={`px-5 py-3 text-[9px] font-black text-slate-400 uppercase ${cls}`}
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                          {items.map((item, index) => {
                            const qty = Number(item.qty) || 1;
                            const price = Number(item.price) || 0;
                            const subtotal = qty * price;
                            const taxRate = Number(item.gst) || 0;
                            const taxAmt =
                              Number(item.gst_amount) ||
                              (subtotal * taxRate) / 100;
                            const itemTotal =
                              Number(item.total) || subtotal + taxAmt;
                            return (
                              <tr
                                key={item.id || `${category}-${index}`}
                                className="hover:bg-slate-50 transition-colors"
                              >
                                <td className="px-5 py-3 text-center font-bold text-slate-400">
                                  {index + 1}
                                </td>
                                <td className="px-5 py-3">
                                  <p className="font-bold text-slate-800">
                                    {item.name}
                                  </p>
                                  {item.description && (
                                    <p className="text-[9px] text-slate-400 mt-0.5">
                                      {item.description}
                                    </p>
                                  )}
                                </td>
                                <td className="px-5 py-3 text-center font-black text-slate-800">
                                  {qty}
                                </td>
                                <td className="px-5 py-3">
                                  ₹{formatCurrency(price)}
                                </td>
                                <td className="px-5 py-3 font-bold text-slate-800">
                                  ₹{formatCurrency(subtotal)}
                                </td>
                                <td className="px-5 py-3 text-center font-bold text-slate-500">
                                  {taxRate}%
                                </td>
                                <td className="px-5 py-3 text-slate-600">
                                  ₹{formatCurrency(taxAmt)}
                                </td>
                                <td className="px-5 py-3 font-black text-slate-900">
                                  ₹{formatCurrency(itemTotal)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              },
            )}

            <div className="bg-[#1a5695] text-white rounded-xl p-5 shadow-md flex justify-between items-center">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-200">
                  Complete Estimation
                </p>
                <h3 className="text-lg font-black uppercase">Grand Total</h3>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black">
                  ₹{formatCurrency(grandTotalWithDealer)}
                </p>
                <p className="text-[9px] font-bold text-blue-200 uppercase tracking-widest">
                  Including GST
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ============ DASHBOARD PREVIEW & ACTION BUTTONS ============ */}
      {estimationResult && showDownload && (
        <div className="space-y-6 print:hidden mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 bg-slate-50 text-[#1a5695] rounded-xl">
                <FileText size={18} />
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  Capacity
                </p>
                <p className="text-base font-black text-slate-800">
                  {estimationResult.total_kw} KW
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 bg-slate-50 text-[#1a5695] rounded-xl">
                <Package size={18} />
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  Panels
                </p>
                <p className="text-base font-black text-slate-800">
                  {estimationResult.panel_qty} Units
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 bg-slate-50 text-[#1a5695] rounded-xl">
                <Layers size={18} />
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  Rating & Price
                </p>
                <p className="text-base font-black text-slate-800">
                  {estimationResult.panel_wattage}W @ ₹
                  {estimationResult.panel_rate_per_watt}
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 bg-green-50 text-green-600 rounded-xl">
                <IndianRupee size={18} />
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  Grand Total
                </p>
                <p className="text-base font-black text-slate-800">
                  ₹{formatCurrency(grandTotalWithDealer)}
                </p>
              </div>
            </div>
          </div>

          {!downloadButtonOnly && (
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                  A4 Estimate Template Ready
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Download or share exact formatted PDF document
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-all shadow-md active:scale-95"
                >
                  <Download size={14} /> Download
                </button>
                <button
                  onClick={handleShareWhatsApp}
                  disabled={sendingWa}
                  className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-green-700 transition-all shadow-md active:scale-95 disabled:opacity-50"
                >
                  {sendingWa ? (
                    <Loader2 className="animate-spin" size={14} />
                  ) : (
                    <MessageCircle size={14} />
                  )}
                  {sendingWa ? "Sending..." : "WhatsApp"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================
          A4 PDF TEMPLATE
          Rendered through a portal to <body>, parked off-screen at a
          real A4 width. NOT display:none, so it can always be measured
          and captured by html2canvas.
      ===================================================== */}
      {estimationResult &&
        createPortal(
          <div
            className="pdf-wrapper"
            aria-hidden="true"
            style={{
              position: "fixed",
              left: "-10000px",
              top: 0,
              width: "210mm",
              pointerEvents: "none",
            }}
          >
            <div
              id="printable-a4-template"
              ref={printRef}
              className="print-page w-[210mm] min-h-[297mm] bg-white text-[#222222] text-[8.5px] leading-[1.12] font-sans shadow-none"
            >
              <div className="pdf-page relative bg-white px-4 py-3">
                {/* HEADER */}
                <div className="border-b-4 border-amber-500 pb-2.5 mb-4">
                  <div className="flex justify-between items-start gap-3">
                    <div className="min-w-0">
                      <h1 className="text-[20px] font-extrabold text-slate-900 tracking-tight leading-tight">
                        BHsquare Solar Installation And Services
                      </h1>
                      <p className="text-[8px] text-slate-700 font-semibold mt-0.5">
                        Kharel, Gandevi, Navsari, Gujarat - 396430
                      </p>
                      <p className="text-[8px] text-slate-700 mt-0.5">
                        Contact: Harsh Patel (+91 8733817262) &nbsp;|&nbsp;
                        GSTIN:{" "}
                        <span className="font-bold text-slate-900">
                          24ABDFB4169R1ZZ
                        </span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="bg-amber-100 text-amber-900 text-[7px] font-extrabold px-2 py-1 rounded-full uppercase tracking-wider inline-block">
                        {inputData.customer_type} Solar Estimate
                      </span>
                      <p className="text-[7px] text-slate-700 mt-0.5">
                        Estimate Date:{" "}
                        <span className="font-bold text-slate-900">
                          {new Date().toLocaleDateString("en-GB")}
                        </span>
                      </p>
                      <p className="text-[7px] text-slate-700">
                        Validity:{" "}
                        <span className="font-bold text-rose-700">
                          15 Days From Date
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* PROJECT */}
                <div className="bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#0369a1] text-white p-5 rounded-lg mb-4">
                  <div className="flex justify-between items-center gap-3">
                    <div className="min-w-0">
                      <p className="text-[7px] text-amber-300 font-extrabold uppercase tracking-widest">
                        Project Name & Capacity
                      </p>
                      <h2 className="text-[16px] font-extrabold mt-0.5 leading-tight">
                        {estimationResult.total_kw} kWp On-Grid{" "}
                        {inputData.customer_type} Solar Project
                      </h2>
                      <p className="text-blue-100 text-[8px] mt-0.5 font-medium">
                        Turnkey EPC with {inputData.panel_brand.toUpperCase()}{" "}
                        {estimationResult.panel_wattage}W TOPCon / Bifacial
                        modules & {inputData.inverter_brand.toUpperCase()}{" "}
                        inverter
                      </p>
                    </div>
                    <div className="bg-white/15 p-1.5 rounded-lg border border-white/30 text-right shrink-0">
                      <p className="text-[6px] text-blue-100 uppercase font-bold">
                        Prepared For Client
                      </p>
                      <p className="text-[16px] font-extrabold text-white">
                        {inputData.customer_name}
                      </p>
                      <p className="text-[7px] text-amber-300 font-bold">
                        DISCOM Net-Metering Connection
                      </p>
                    </div>
                  </div>
                </div>

                {/* INVESTMENT SUMMARY */}
                <div className="mb-4 pdf-section">
                  <h3 className="text-[8px] font-extrabold text-slate-600 uppercase tracking-wider mb-1">
                    Project & Subsidy Investment Summary
                  </h3>
                  <div className="grid grid-cols-5 gap-1.5">
                    <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-300">
                      <p className="text-[7px] text-slate-600 font-semibold">
                        System Capacity
                      </p>
                      <p className="text-[13px] font-extrabold text-slate-900 mt-0.5">
                        {estimationResult.total_kw} kWp
                      </p>
                      <p className="text-[6.5px] text-slate-500">
                        {estimationResult.panel_qty} ×{" "}
                        {inputData.panel_brand.toUpperCase()}{" "}
                        {estimationResult.panel_wattage}W
                      </p>
                    </div>
                    <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-300">
                      <p className="text-[7px] text-slate-600 font-semibold">
                        Gross Project Cost
                      </p>
                      <p className="text-[16px] font-extrabold text-blue-900 mt-0.5">
                        ₹{formatCurrency(grossCost)}
                      </p>
                      <p className="text-[6.5px] text-slate-500">
                        Incl. GST & Civil
                      </p>
                    </div>
                    <div className="bg-rose-50 p-3.5 rounded-lg border border-rose-300">
                      <p className="text-[7px] text-rose-800 font-bold uppercase">
                        Special Discount
                      </p>
                      <p className="text-[16px] font-extrabold text-rose-700 mt-0.5">
                        ₹{formatCurrency(discountTotal)}
                      </p>
                      <p className="text-[6.5px] text-rose-600">
                        Total Project Cost
                      </p>
                    </div>
                    <div className="bg-amber-50 p-3.5 rounded-lg border border-amber-300">
                      <p className="text-[7px] text-amber-900 font-bold uppercase">
                        Govt Subsidy Benefit
                      </p>
                      <p className="text-[16px] font-extrabold text-amber-700 mt-0.5">
                        ₹{formatCurrency(subsidyAmount)}
                      </p>
                      <p className="text-[6.5px] text-amber-800">
                        Estimated Benefit
                      </p>
                    </div>
                    <div className="bg-emerald-50 p-3.5 rounded-lg border border-emerald-400">
                      <p className="text-[7px] text-emerald-900 font-bold uppercase">
                        Net Cost To Customer
                      </p>
                      <p className="text-[16px] font-extrabold text-emerald-800 mt-0.5">
                        ₹{formatCurrency(netCost)}
                      </p>
                      <p className="text-[6.5px] text-emerald-700">
                        Effective Investment
                      </p>
                    </div>
                  </div>
                </div>

                {/* PRICE + DOCUMENTS */}
                <div className="grid grid-cols-2 gap-4 pdf-section mb-6">
                  <div>
                    <p className="text-[14px] font-extrabold uppercase tracking-wider text-[#1d4e89] border-b-2 border-[#1d4e89] pb-0.5 mb-1">
                      Price
                    </p>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                      <div className="flex justify-between text-[12px] pb-1 border-b border-slate-200">
                        <span>Total System Cost</span>
                        <span className="font-extrabold">
                          ₹{formatCurrency(grossCost)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[12px] pb-1 border-b border-slate-200">
                        <span className="text-rose-700 font-bold">
                          Special Discount
                        </span>
                        <span className="font-extrabold text-rose-700">
                          - ₹{formatCurrency(discountTotal)}
                        </span>
                      </div>
                      <div className="flex justify-between py-1.5 px-2 bg-slate-900 text-white rounded-md">
                        <span className="font-bold text-[12px]">
                          Total Payable After Discount
                        </span>
                        <span className="font-extrabold text-[14px]">
                          ₹{formatCurrency(payable)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[12px] py-1 border-b border-slate-200">
                        <span className="text-emerald-700 font-bold">
                          Subsidy Get Back
                        </span>
                        <span className="font-extrabold text-emerald-700">
                          - ₹{formatCurrency(subsidy)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[12px] py-1">
                        <span className="font-extrabold">
                          Total Cost After Subsidy
                        </span>
                        <span className="font-extrabold">
                          ₹{formatCurrency(netCost)}
                        </span>
                      </div>
                    </div>
                    <p className="text-[6.5px] text-slate-500 italic mt-1">
                      Amount in Words: Rupees {formatCurrency(netCost)} Only
                    </p>
                  </div>

                  <div>
                    <p className="text-[14px] font-extrabold uppercase tracking-wider text-[#1d4e89] border-b-2 border-[#1d4e89] pb-0.5 mb-3">
                      Required Documents
                    </p>
                    <div className="border border-slate-300 rounded-lg overflow-hidden grid grid-cols-2">
                      {[
                        "Electricity Bill",
                        "Bank Details",
                        "Aadhar Card",
                        "Property Tax Bill",
                        "Pan Card",
                      ].map((doc) => (
                        <div
                          key={doc}
                          className="flex items-center gap-1.5 p-2 border-b border-slate-200"
                        >
                          <span className="w-3.5 h-3.5 rounded-full bg-blue-100 text-blue-700 text-[7px] font-bold flex items-center justify-center shrink-0">
                            ✓
                          </span>
                          <span className="text-slate-800 font-bold text-[12px]">
                            {doc}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="text-[6.5px] text-slate-500 italic mt-1">
                      * All taxes, freight, DISCOM connectivity fees and
                      installation labour are included in the total system cost
                      above.
                    </p>
                  </div>
                </div>

                {/* TECHNICAL */}
                <div className="mb-3.5 pdf-section mt-2">
                  <p className="text-[12px] font-extrabold uppercase tracking-wider text-[#1d4e89] border-b-2 border-[#1d4e89] pb-0.5 mb-1">
                    Technical System Configuration
                  </p>
                  <div className="grid grid-cols-2 gap-x-5">
                    {[
                      [
                        "Solar Panels:",
                        `${inputData.panel_brand.toUpperCase()} ${estimationResult.panel_wattage}W TOPCon / Bifacial (${estimationResult.panel_qty} Pcs)`,
                      ],
                      [
                        "Daily Generation:",
                        `~${Math.round(estimationResult.total_kw * 4)} Units / Day`,
                      ],
                      [
                        "Solar Inverter:",
                        `${inputData.inverter_wattage} kW - ${inputData.inverter_brand.toUpperCase()} On-Grid`,
                      ],
                      [
                        "Monthly Generation:",
                        `~${Math.round(estimationResult.total_kw * 120)} Units / Month`,
                      ],
                      ["Structure Spec:", "Heavy HDGI (40×60)"],
                      ["Avg DISCOM Tariff:", "₹8.00 / Unit"],
                      ["Protection Systems:", "ACDB/DCDB + LA"],
                      ["Scope of Work:", "Turnkey EPC (Design to Net-Meter)"],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex justify-between py-2 border-b border-slate-100 gap-2"
                      >
                        <span className="text-slate-600 text-[14px]">
                          {label}
                        </span>
                        <span
                          className={`font-bold text-right text-[12px] ${
                            label === "Scope of Work:"
                              ? "text-emerald-700"
                              : "text-slate-900"
                          }`}
                        >
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* BANK + PAYMENT */}
                <div className="grid grid-cols-2 gap-4 pdf-section mb-6 mt-8">
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-[14px]">
                    <p className="font-extrabold text-blue-900 mb-1">
                      Official Bank Account Details
                    </p>
                    <div className="grid grid-cols-2 gap-x-3 text-[10px]">
                      <div className="py-1 border-b border-slate-200">
                        <span className="text-slate-600">Account Name:</span>
                        <span className="font-bold text-slate-900 block leading-tight">
                          BHSQUARE SOLAR INSTALLATION AND SERVICES
                        </span>
                      </div>
                      <div className="py-1 border-b border-slate-200">
                        <span className="text-slate-600">Account Number:</span>
                        <span className="font-bold text-slate-900 block tracking-wider">
                          3422 0200 0012 50
                        </span>
                      </div>
                      <div className="py-1">
                        <span className="text-slate-600">Bank & Branch:</span>
                        <span className="font-bold text-slate-900 block">
                          Bank of Baroda, Kharel
                        </span>
                      </div>
                      <div className="py-1">
                        <span className="text-slate-600">IFSC Code:</span>
                        <span className="font-bold text-emerald-800 block tracking-widest">
                          BARB0KHAREL
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-amber-50 p-2.5 rounded-lg border border-amber-300 text-[12px]">
                    <p className="font-extrabold text-amber-900 mb-1">
                      Payment & Execution Notes
                    </p>
                    <p className="font-bold text-rose-800 bg-rose-100 p-1 rounded border border-rose-200 leading-relaxed mb-1 text-[11px]">
                      • કામ પૂર્ણ થાય ત્યાં સુધીમાં 80% પેમેન્ટ કરવાનું રહેશે.
                      નહિતર મીટર ફાઈલ GEB / DISCOM માં મુકવામાં આવશે નહિ.
                    </p>
                    <div className="text-[11px]">
                      <p className="font-medium text-slate-700 leading-relaxed">
                        • આ ESTIMATE બનાવ્યા તારીખથી 15 દિવસ સુધી જ માન્ય ગણાશે.
                      </p>
                      <p className="font-medium text-slate-700 leading-relaxed">
                        • Mandatory GEB/DGVCL agreement on ₹300 E-Stamp paper.
                      </p>
                    </div>
                  </div>
                </div>

                {/* WARNINGS + TERMS */}
                <div className="grid grid-cols-2 gap-4 pdf-section mb-2 mt-5">
                  <div className="bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                    <p className="text-[14px] font-extrabold uppercase tracking-wider text-rose-800 border-b border-rose-300 pb-0.5 mb-1">
                      Important Warnings
                    </p>
                    <ul className="text-[9px] text-rose-900 font-medium">
                      <li>
                        • Meter / DISCOM charges, where applicable, are borne by
                        the customer.
                      </li>
                      <li>
                        • Physical or environmental damage is excluded from
                        warranty scope.
                      </li>
                      <li>
                        • Final generation depends on weather, site conditions
                        and system availability.
                      </li>
                      <li>
                        • Subsidy is subject to applicable government / DISCOM
                        approval and eligibility.
                      </li>
                    </ul>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-2.5">
                    <p className="text-[14px] font-extrabold uppercase tracking-wider text-[#1d4e89] border-b-2 border-[#1d4e89] pb-0.5 mb-1">
                      Terms & Conditions
                    </p>
                    <ul className="text-[9px] text-slate-700 font-medium">
                      <li>
                        • 30 Years linear performance warranty on solar panels.
                      </li>
                      <li>• 8 Years warranty on solar on-grid inverter.</li>
                      <li>• 5 Years comprehensive system O&M warranty.</li>
                      <li>
                        • Three-Phase / 6 kW+ DISCOM meter charges borne by
                        customer.
                      </li>
                      <li>
                        • Standard manufacturer terms apply to component
                        warranties.
                      </li>
                      <li>
                        • Warranty excludes physical or environmental damage.
                      </li>
                    </ul>
                  </div>
                </div>

                {/* SIGNATURES */}
                <div className="pt-2 mt-6 border-t-2 border-slate-200 pdf-section">
                  <div className="grid grid-cols-3 gap-4 items-end">
                    <div className="text-[9px] text-slate-600">
                      <p className="font-extrabold text-[10px] text-slate-800">
                        Sales Contact
                      </p>
                      <p className="font-bold text-slate-900">Harsh Patel</p>
                      <p className="font-semibold text-blue-800">
                        +91 8733817262
                      </p>
                      <p>BHsquare Solar, Navsari</p>
                    </div>
                    <div className="border-t border-slate-400 pt-1 text-center">
                      <p className="font-bold text-[12px] text-slate-800">
                        {inputData.customer_name}
                      </p>
                      <p className="text-[6.5px] text-slate-500 mt-2">
                        (Client Signature & Stamp)
                      </p>
                    </div>
                    <div className="border-t border-amber-500 pt-1 text-center">
                      <p className="font-bold text-[12px] text-slate-800">
                        BHsquare Solar
                      </p>
                      <p className="text-[6.5px] text-slate-500 mt-2">
                        (Authorized Signatory & Stamp)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pdf-footer text-center text-[6.5px] mt-3 text-slate-400 border-t border-slate-100">
                  BHsquare Solar Installation And Services &nbsp;•&nbsp; Page 1
                  of 1 &nbsp;•&nbsp; Proposal for {inputData.customer_name}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* ======================= AUTO PDF PREVIEW (inline) ======================= */}
      {estimationResult && !downloadButtonOnly && (
        <div className="mt-6 bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden print:hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-200 bg-slate-50">
            <FileText size={16} className="text-slate-500" />
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-700">
              PDF Preview
            </h3>
          </div>
          <div className="relative bg-slate-100" style={{ height: "80vh" }}>
            {previewUrl ? (
              <iframe
                src={`${previewUrl}#zoom=100`}
                title="PDF Preview"
                className="w-full h-full border-0"
              />
            ) : previewLoading ? (
              <div className="flex h-full items-center justify-center">
                <Loader2 className="animate-spin text-slate-400" size={32} />
              </div>
            ) : null}

            {previewUrl && previewLoading && (
              <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center p-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-600 shadow-sm">
                  <Loader2 className="animate-spin" size={12} />
                  Updating preview…
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default EstimationPanel;

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const COLORS = {
  primary: [26, 86, 149],
  primaryDark: [15, 76, 129],
  navy: [15, 23, 42],
  amber: [245, 158, 11],
  emerald: [5, 150, 105],
  white: [255, 255, 255],
  slate900: [15, 23, 42],
  slate700: [51, 65, 85],
  slate600: [71, 85, 105],
  slate500: [100, 116, 139],
  slate400: [148, 163, 184],
  slate300: [203, 213, 225],
  slate200: [226, 232, 240],
  slate100: [241, 245, 249],
  slate50: [248, 250, 252],
  softBlue: [239, 246, 255],
};

const PHASE_FALLBACK = {
  1: "Residential - 1 Phase",
  2: "Residential - 3 Phase",
  3: "Commercial - 1 Phase",
  4: "Commercial - 3 Phase",
};

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

const toNumber = (value) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const asciiText = (value) =>
  String(value ?? "")
    .replace(/\u20b9/g, "Rs. ")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const formatNumber = (value, fractionDigits = 2) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(toNumber(value));

const formatMoney = (value) => {
  const number = toNumber(value);
  const sign = number < 0 ? "-" : "";
  return `${sign}Rs. ${formatNumber(Math.abs(number))}`;
};

const formatQuantity = (value) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(toNumber(value));

const formatDate = (date) =>
  date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const numberToIndianWords = (value) => {
  const number = Math.floor(Math.abs(toNumber(value)));
  if (number === 0) return "";

  const groups = [
    [10000000, "Crore"],
    [100000, "Lakh"],
    [1000, "Thousand"],
    [100, "Hundred"],
  ];

  for (const [divisor, label] of groups) {
    if (number >= divisor) {
      const remainder = number % divisor;
      const prefix = numberToIndianWords(Math.floor(number / divisor));
      const suffix = remainder ? numberToIndianWords(remainder) : "";
      return `${prefix} ${label}${suffix ? ` ${suffix}` : ""}`.trim();
    }
  }

  if (number < 20) return ONES[number];

  return `${TENS[Math.floor(number / 10)]}${
    number % 10 ? ` ${ONES[number % 10]}` : ""
  }`;
};

const amountInWords = (value) => {
  let rupees = Math.floor(Math.abs(toNumber(value)));
  let paise = Math.round((Math.abs(toNumber(value)) - rupees) * 100);

  if (paise === 100) {
    rupees += 1;
    paise = 0;
  }

  if (!rupees && !paise) return "Zero Rupees Only";

  let words = rupees ? `${numberToIndianWords(rupees)} Rupees` : "";
  if (paise) {
    words += `${words ? " and " : ""}${numberToIndianWords(paise)} Paise`;
  }

  return `${words} Only`;
};

const getItemAmounts = (item) => {
  const price = toNumber(item?.price);
  const qty = toNumber(item?.qty);
  const gstRate = toNumber(item?.gst);
  const base = price * qty;
  const gst = base * (gstRate / 100);

  return { price, qty, gstRate, base, gst, total: base + gst };
};

export const downloadEstimationsPDF = ({
  estimations = [],
  searchQuery = "",
  phaseId,
  phaseName,
}) => {
  try {
    const now = new Date();
    const generatedOn = formatDate(now);
    const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      "0",
    )}${String(now.getDate()).padStart(2, "0")}`;
    const resolvedPhaseName =
      asciiText(phaseName) ||
      PHASE_FALLBACK[String(phaseId)] ||
      (phaseId ? `Phase ${phaseId}` : "All Phases");
    const reportNo = `EST-${dateStamp}-P${phaseId || "0"}`;

    const document = new jsPDF("p", "mm", "a4");
    const pageWidth = document.internal.pageSize.getWidth();
    const pageHeight = document.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;
    const contentBottom = pageHeight - 20;

    document.setProperties({
      title: `Estimation Services Report - ${resolvedPhaseName}`,
      subject: "Estimation services breakdown with GST summary",
      author: "BHSQUARE SOLAR INSTALLATION AND SERVICES",
      creator: "BHSQUARE SolarOS",
    });

    const searchTerm = asciiText(searchQuery).toLowerCase();
    const filtered = (Array.isArray(estimations) ? estimations : []).filter(
      (item) =>
        !searchTerm ||
        asciiText(item?.name).toLowerCase().includes(searchTerm),
    );

    const groupMap = new Map();
    const groups = [];

    filtered.forEach((item) => {
      const typeName = asciiText(item?.type?.name) || "Uncategorized";
      if (!groupMap.has(typeName)) {
        const group = {
          name: typeName,
          items: [],
          base: 0,
          gst: 0,
          total: 0,
        };
        groupMap.set(typeName, group);
        groups.push(group);
      }

      const group = groupMap.get(typeName);
      const amounts = getItemAmounts(item);

      group.items.push({ item, amounts });
      group.base += amounts.base;
      group.gst += amounts.gst;
      group.total += amounts.total;
    });

    const totalBase = groups.reduce((sum, group) => sum + group.base, 0);
    const totalGst = groups.reduce((sum, group) => sum + group.gst, 0);
    const grandTotal = totalBase + totalGst;

    const setFont = (style = "normal", size = 8, color = COLORS.slate700) => {
      document.setFont("helvetica", style);
      document.setFontSize(size);
      document.setTextColor(...color);
    };

    const fitFontSize = (text, maxWidth, startSize, minSize = 7) => {
      let size = startSize;
      document.setFontSize(size);
      while (document.getTextWidth(text) > maxWidth && size > minSize) {
        size -= 0.25;
        document.setFontSize(size);
      }
      return size;
    };

    const drawSummaryCard = ({
      x,
      y,
      width,
      height,
      label,
      value,
      note,
      fill,
      border,
      labelColor,
      valueColor,
      noteColor,
    }) => {
      document.setFillColor(...fill);
      if (border) {
        document.setDrawColor(...border);
        document.setLineWidth(0.25);
        document.roundedRect(x, y, width, height, 2.4, 2.4, "FD");
      } else {
        document.roundedRect(x, y, width, height, 2.4, 2.4, "F");
      }

      setFont("bold", 6.2, labelColor);
      document.text(label, x + 3.5, y + 6);

      setFont("bold", 11, valueColor);
      fitFontSize(value, width - 7, 11, 7.5);
      document.text(value, x + 3.5, y + 13.5);

      setFont("normal", 5.9, noteColor);
      document.text(note, x + 3.5, y + 19.3);
    };

    const drawSectionTitle = (title, x, y) => {
      document.setFillColor(...COLORS.primary);
      document.rect(x, y - 3.1, 1.6, 4.2, "F");
      setFont("bold", 7.8, COLORS.navy);
      document.text(title, x + 4, y);
    };

    const drawHeader = () => {
      document.setFillColor(...COLORS.primary);
      document.rect(0, 0, pageWidth, 2.2, "F");

      setFont("bold", 20, COLORS.navy);
      document.text("BHSQUARE", margin, 14.5);

      setFont("bold", 6.8, COLORS.primary);
      document.text("SOLAR INSTALLATION AND SERVICES", margin, 20.5);

      setFont("normal", 6.9, COLORS.slate500);
      document.text(
        "Kharel, Gandevi, Navsari, Gujarat - 396430  |  GSTIN: 24ABDFB4169R1ZZ",
        margin,
        26,
      );
      document.text("Contact: Harsh Patel  |  +91 8733817262", margin, 30.5);

      document.setFillColor(...COLORS.primary);
      document.roundedRect(pageWidth - margin - 52, 8, 52, 7.6, 1.8, 1.8, "F");
      setFont("bold", 6.8, COLORS.white);
      document.text("ESTIMATION REPORT", pageWidth - margin - 26, 12.8, {
        align: "center",
      });

      setFont("bold", 6.8, COLORS.slate600);
      document.text(`Phase: ${resolvedPhaseName}`, pageWidth - margin, 21.5, {
        align: "right",
      });

      setFont("normal", 6.5, COLORS.slate500);
      document.text(`Generated: ${generatedOn}`, pageWidth - margin, 26, {
        align: "right",
      });
      document.text(`Report No: ${reportNo}`, pageWidth - margin, 30, {
        align: "right",
      });

      document.setFillColor(...COLORS.amber);
      document.rect(margin, 34, contentWidth, 1.3, "F");
    };

    const drawContinuationHeader = () => {
      document.setFillColor(...COLORS.primary);
      document.rect(0, 0, pageWidth, 1.8, "F");

      setFont("bold", 10.5, COLORS.navy);
      document.text("BHSQUARE", margin, 11.5);

      setFont("normal", 6.5, COLORS.slate500);
      document.text("Solar Installation and Services", margin, 16);

      setFont("bold", 7.2, COLORS.primary);
      document.text("ESTIMATION SERVICES REPORT", pageWidth - margin, 11.5, {
        align: "right",
      });

      setFont("normal", 6.3, COLORS.slate500);
      document.text(
        `${resolvedPhaseName}  |  ${generatedOn}`,
        pageWidth - margin,
        16,
        { align: "right" },
      );

      document.setFillColor(...COLORS.amber);
      document.rect(margin, 19.5, contentWidth, 0.9, "F");
    };

    const drawFooter = (pageNumber, pageCount) => {
      document.setDrawColor(...COLORS.slate200);
      document.setLineWidth(0.2);
      document.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

      setFont("normal", 6.2, COLORS.slate400);
      document.text(
        "BHSQUARE SOLAR INSTALLATION AND SERVICES",
        margin,
        pageHeight - 8.5,
      );
      document.text(
        "System-generated estimation report",
        pageWidth / 2,
        pageHeight - 8.5,
        { align: "center" },
      );
      document.text(
        `Page ${pageNumber} of ${pageCount}`,
        pageWidth - margin,
        pageHeight - 8.5,
        { align: "right" },
      );
    };

    // ---------- Page header + summary cards ----------
    drawHeader();

    const cardGap = 3;
    const cardWidth = (contentWidth - cardGap * 3) / 4;
    const cardY = 41;
    const cardHeight = 24;

    drawSummaryCard({
      x: margin,
      y: cardY,
      width: cardWidth,
      height: cardHeight,
      label: "TOTAL ITEMS",
      value: String(filtered.length),
      note: `${groups.length} ${groups.length === 1 ? "category" : "categories"}`,
      fill: COLORS.slate50,
      border: COLORS.slate200,
      labelColor: COLORS.slate500,
      valueColor: COLORS.navy,
      noteColor: COLORS.slate400,
    });

    drawSummaryCard({
      x: margin + cardWidth + cardGap,
      y: cardY,
      width: cardWidth,
      height: cardHeight,
      label: "SUBTOTAL (EXCL. GST)",
      value: formatMoney(totalBase),
      note: "Before tax",
      fill: COLORS.slate50,
      border: COLORS.slate200,
      labelColor: COLORS.slate500,
      valueColor: COLORS.navy,
      noteColor: COLORS.slate400,
    });

    drawSummaryCard({
      x: margin + (cardWidth + cardGap) * 2,
      y: cardY,
      width: cardWidth,
      height: cardHeight,
      label: "GST AMOUNT",
      value: formatMoney(totalGst),
      note: "As per configured rates",
      fill: COLORS.slate50,
      border: COLORS.slate200,
      labelColor: COLORS.slate500,
      valueColor: COLORS.navy,
      noteColor: COLORS.slate400,
    });

    drawSummaryCard({
      x: margin + (cardWidth + cardGap) * 3,
      y: cardY,
      width: cardWidth,
      height: cardHeight,
      label: "GRAND TOTAL",
      value: formatMoney(grandTotal),
      note: "Inclusive of GST",
      fill: COLORS.navy,
      border: null,
      labelColor: COLORS.amber,
      valueColor: COLORS.white,
      noteColor: COLORS.slate300,
    });

    // ---------- Items table ----------
    drawSectionTitle("ESTIMATION BREAKDOWN", margin, 75.5);
    setFont("normal", 6.4, COLORS.slate400);
    document.text(
      `${filtered.length} of ${estimations.length} items${
        searchTerm ? ` matching "${asciiText(searchQuery)}"` : ""
      }`,
      pageWidth - margin,
      75.5,
      { align: "right" },
    );

    const tableBody = [];

    groups.forEach((group) => {
      tableBody.push([
        {
          content: group.name.toUpperCase(),
          colSpan: 6,
          styles: {
            fillColor: COLORS.softBlue,
            textColor: COLORS.primary,
            fontStyle: "bold",
            fontSize: 7.2,
            halign: "left",
            cellPadding: { top: 2.8, right: 3, bottom: 2.8, left: 3 },
          },
        },
      ]);

      group.items.forEach(({ item, amounts }, index) => {
        tableBody.push([
          {
            content: String(index + 1),
            styles: {
              halign: "center",
              fontStyle: "bold",
              textColor: COLORS.slate400,
            },
          },
          {
            content: asciiText(item?.name) || "-",
            styles: {
              halign: "left",
              fontStyle: "bold",
              textColor: COLORS.slate900,
            },
          },
          {
            content: formatQuantity(amounts.qty),
            styles: { halign: "center" },
          },
          {
            content: formatMoney(amounts.price),
            styles: { halign: "right" },
          },
          {
            content: amounts.gstRate ? `${formatNumber(amounts.gstRate)}%` : "-",
            styles: { halign: "center" },
          },
          {
            content: formatMoney(amounts.total),
            styles: {
              halign: "right",
              fontStyle: "bold",
              textColor: COLORS.emerald,
            },
          },
        ]);
      });

      tableBody.push([
        {
          content: "TYPE SUBTOTAL (INCL. GST)",
          colSpan: 5,
          styles: {
            fillColor: COLORS.slate50,
            halign: "right",
            fontStyle: "bold",
            fontSize: 6.8,
            textColor: COLORS.slate500,
          },
        },
        {
          content: formatMoney(group.total),
          styles: {
            fillColor: COLORS.slate50,
            halign: "right",
            fontStyle: "bold",
            fontSize: 7.8,
            textColor: COLORS.emerald,
          },
        },
      ]);
    });

    if (!tableBody.length) {
      tableBody.push([
        {
          content:
            "No estimation items found for the selected phase or search filter.",
          colSpan: 6,
          styles: {
            halign: "center",
            fontStyle: "italic",
            textColor: COLORS.slate500,
            cellPadding: 8,
          },
        },
      ]);
    }

    autoTable(document, {
      startY: 79,
      head: [
        ["#", "ESTIMATION NAME", "QTY", "UNIT PRICE", "GST", "TOTAL (INCL. GST)"],
      ],
      body: tableBody,
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 7.8,
        cellPadding: 3,
        lineColor: COLORS.slate200,
        lineWidth: 0.15,
        textColor: COLORS.slate700,
        valign: "middle",
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: COLORS.primary,
        textColor: COLORS.white,
        fontStyle: "bold",
        fontSize: 6.8,
        cellPadding: 4,
        halign: "center",
        lineWidth: 0,
      },
      bodyStyles: {
        minCellHeight: 7,
      },
      alternateRowStyles: {
        fillColor: COLORS.slate50,
      },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        1: { cellWidth: 68, halign: "left" },
        2: { cellWidth: 16, halign: "center" },
        3: { cellWidth: 32, halign: "right" },
        4: { cellWidth: 16, halign: "center" },
        5: { cellWidth: 40, halign: "right" },
      },
      margin: { top: 32, right: margin, bottom: 18, left: margin },
      tableWidth: contentWidth,
      rowPageBreak: "avoid",
    });

    // ---------- Grand total ----------
    const ensureSpace = (currentY, neededHeight) =>
      currentY + neededHeight <= contentBottom
        ? currentY
        : (document.addPage(), 38);

    let cursorY = ensureSpace((document.lastAutoTable?.finalY || 79) + 10, 32);

    document.setFillColor(...COLORS.navy);
    document.roundedRect(margin, cursorY, contentWidth, 27, 3, 3, "F");

    document.setFillColor(...COLORS.amber);
    document.roundedRect(margin, cursorY, 2.6, 27, 1.3, 1.3, "F");

    setFont("bold", 6.8, COLORS.amber);
    document.text("GRAND TOTAL (INCL. GST)", margin + 7, cursorY + 6.5);

    const totalText = formatMoney(grandTotal);
    setFont("bold", 15, COLORS.white);
    fitFontSize(totalText, 78, 15, 10);
    document.text(totalText, pageWidth - margin - 5, cursorY + 12.5, {
      align: "right",
    });

    setFont("normal", 6.2, COLORS.slate300);
    document.text(
      `Subtotal: ${formatMoney(totalBase)}   |   GST: ${formatMoney(
        totalGst,
      )}`,
      margin + 7,
      cursorY + 12.5,
    );

    document.setDrawColor(71, 85, 105);
    document.setLineWidth(0.2);
    document.line(
      margin + 7,
      cursorY + 16.5,
      pageWidth - margin - 5,
      cursorY + 16.5,
    );

    setFont("normal", 6.2, COLORS.slate300);
    const wordsLines = document
      .splitTextToSize(
        `Amount in words: ${amountInWords(grandTotal)}`,
        contentWidth - 14,
      )
      .slice(0, 2);
    document.text(wordsLines, margin + 7, cursorY + 21.5);

    cursorY += 27 + 8;

    // ---------- Notes & signatures (kept together) ----------
    const notes = [
      "All amounts are in Indian Rupees (INR). GST is applied as per the configured rate for each item.",
      "Rates shown are based on the selected estimation phase and are subject to change without prior notice.",
      "This is a system-generated report from BHSQUARE SolarOS.",
    ];

    setFont("normal", 6.5, COLORS.slate500);
    const noteLines = notes.map((note) =>
      document.splitTextToSize(note, contentWidth - 5),
    );
    const notesHeight =
      5.5 +
      noteLines.reduce(
        (sum, lines) => sum + (lines.length - 1) * 3.8 + 4.2,
        0,
      );

    cursorY = ensureSpace(cursorY, notesHeight + 14);

    drawSectionTitle("NOTES & TERMS", margin, cursorY);
    cursorY += 5.5;

    noteLines.forEach((lines) => {
      document.text(`- ${lines[0]}`, margin, cursorY);
      lines.slice(1).forEach((line) => {
        cursorY += 3.8;
        document.text(`  ${line}`, margin, cursorY);
      });
      cursorY += 4.2;
    });

    // ---------- Signatures ----------
    document.setDrawColor(...COLORS.slate200);
    document.setLineWidth(0.2);
    document.line(margin, cursorY, pageWidth - margin, cursorY);

    const signatureLineY = cursorY + 8.5;

    document.setDrawColor(...COLORS.slate300);
    document.line(margin, signatureLineY, 74, signatureLineY);
    document.line(136, signatureLineY, pageWidth - margin, signatureLineY);

    setFont("bold", 7.2, COLORS.navy);
    document.text("BH SQUARE SERVICES", margin, signatureLineY - 1.5);
    document.text("BH SQUARE SERVICES", pageWidth - margin, signatureLineY - 1.5, {
      align: "right",
    });

    setFont("normal", 6.2, COLORS.slate500);
    document.text("Prepared By", margin, signatureLineY + 3.5);
    document.text("Authorised Signatory", pageWidth - margin, signatureLineY + 3.5, {
      align: "right",
    });

    // ---------- Page headers/footers ----------
    const pageCount = document.getNumberOfPages();

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      document.setPage(pageNumber);
      if (pageNumber > 1) drawContinuationHeader();
      drawFooter(pageNumber, pageCount);
    }

    const phaseSlug =
      asciiText(resolvedPhaseName)
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-+|-+$/g, "") || `Phase-${phaseId || "All"}`;

    document.save(
      `BHSquare-Estimation-Report-${phaseSlug}-${dateStamp}.pdf`,
    );
  } catch (error) {
    console.error("PDF Generation Error:", error);
    throw new Error(error?.message || "Failed to generate PDF");
  }
};

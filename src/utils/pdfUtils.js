import { jsPDF } from "jspdf";
import "jspdf-autotable";

export const downloadEstimationsPDF = ({
  estimations,
  searchQuery,
  phaseId,
  formatCurrency,
  calculateItemTotal,
}) => {
  const filtered = estimations.filter((item) =>
    item.name?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.getWidth();
  const title = "Estimation Services Report";
  const subtitle = `Generated on ${new Date().toLocaleDateString("en-IN")}`;
  const phaseLabel = `Phase: ${
    {
      1: "Residential - 1 Phase",
      2: "Residential - 3 Phase",
      3: "Commercial - 1 Phase",
      4: "Commercial - 3 Phase",
    }[phaseId] || "Unknown"
  }`;

  doc.setFillColor(26, 86, 149);
  doc.rect(0, 0, pageWidth, 30, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(title, 14, 16);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(subtitle, 14, 24);
  doc.text(phaseLabel, pageWidth - 14 - doc.getTextWidth(phaseLabel), 24, {
    align: "right",
  });

  const totalValue = filtered.reduce(
    (sum, item) => sum + calculateItemTotal(item.price, item.qty, item.gst),
    0,
  );

  doc.setTextColor(40, 40, 40);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Estimation Summary", 14, 44);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Total Items: ${filtered.length}`, 14, 52);
  doc.text(
    `Grand Total (Incl. GST): ${formatCurrency(totalValue)}`,
    14,
    60,
  );

  const tableColumn = [
    "#",
    "Estimation Name",
    "Type",
    "Qty",
    "Unit Price (₹)",
    "GST (%)",
    "Total (Incl. GST)",
  ];

  const tableRows = filtered.map((item, index) => [
    index + 1,
    item.name || "",
    item.type?.name || "Uncategorized",
    parseFloat(item.qty || 0).toFixed(2),
    formatCurrency(parseFloat(item.price || 0)),
    item.gst ? `${parseFloat(item.gst).toFixed(2)}%` : "0%",
    formatCurrency(
      Math.round(Math.abs(calculateItemTotal(item.price, item.qty, item.gst))),
    ),
  ]);

  doc.autoTable({
    startY: 72,
    head: [tableColumn],
    body: tableRows,
    theme: "striped",
    headStyles: {
      fillColor: [26, 86, 149],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 9,
      cellPadding: 4,
    },
    bodyStyles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [60, 60, 60],
    },
    alternateRowStyles: {
      fillColor: [240, 244, 248],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      3: { cellWidth: 15, halign: "center" },
      4: { cellWidth: 28, halign: "right" },
      5: { cellWidth: 20, halign: "center" },
      6: { cellWidth: 30, halign: "right" },
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = doc.lastAutoTable.finalY + 12;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(
    `Grand Total (Incl. GST): ${formatCurrency(totalValue)}`,
    14,
    finalY,
  );

  doc.save(`Estimation-Report-Phase-${phaseId}.pdf`);
};

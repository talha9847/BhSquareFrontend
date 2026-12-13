import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const formatCurrency = (value) =>
  `Rs. ${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)}`;

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const capitalize = (value) =>
  String(value || "")
    .trim()
    .replace(/^\w/, (character) => character.toUpperCase());

const buildRows = ({ items, entityKey, getAmount, getRate }) =>
  items.map((item, index) => ({
    srNo: index + 1,
    customer: item.customer_name || "N/A",
    mobile: item.mobile || "N/A",
    entity: item[entityKey] || "N/A",
    system: item.type || "—",
    capacity: Number(item.total_kw) || 0,
    rate: Number(getRate(item)) || 0,
    amount: Number(getAmount(item)) || 0,
    status: capitalize(item.status) || "Pending",
  }));

const buildTotals = (rows) =>
  rows.reduce(
    (acc, row) => {
      acc.capacity += row.capacity;
      acc.amount += row.amount;
      return acc;
    },
    { capacity: 0, amount: 0 },
  );

export const exportCommissionPdf = ({
  items,
  title,
  entityLabel,
  entityKey,
  statusLabel,
  scopeLabel,
  filename,
  getAmount,
  getRate,
}) => {
  if (!items.length) return false;

  const rows = buildRows({ items, entityKey, getAmount, getRate });
  const totals = buildTotals(rows);
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;
  const contentWidth = Math.floor(pageWidth - margin * 2);

  doc.setFillColor(26, 86, 149);
  doc.rect(0, 0, pageWidth, 78, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(title, margin, 32);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text(
    `${statusLabel} commissions  ·  ${scopeLabel}  ·  ${rows.length} record${
      rows.length === 1 ? "" : "s"
    }`,
    margin,
    53,
  );

  doc.setFontSize(9.5);
  doc.text(
    `Generated: ${new Date().toLocaleDateString("en-IN")}`,
    pageWidth - margin,
    32,
    { align: "right" },
  );
  doc.text(
    `Total commission: ${formatCurrency(totals.amount)}`,
    pageWidth - margin,
    53,
    { align: "right" },
  );

  autoTable(doc, {
    startY: 96,
    head: [
      [
        "#",
        "Customer",
        "Contact",
        entityLabel,
        "Capacity",
        "Rate / kW",
        "Commission",
        "Status",
      ],
    ],
    body: rows.map((row) => [
      row.srNo,
      row.customer,
      row.mobile,
      row.entity,
      `${formatNumber(row.capacity)} kW`,
      formatCurrency(row.rate),
      formatCurrency(row.amount),
      row.status,
    ]),
    foot: [
      [
        { content: "TOTAL", colSpan: 4, styles: { halign: "right" } },
        {
          content: `${formatNumber(totals.capacity)} kW`,
          styles: { halign: "center" },
        },
        "",
        {
          content: formatCurrency(totals.amount),
          styles: { halign: "center" },
        },
        {
          content: `${rows.length} record${rows.length === 1 ? "" : "s"}`,
          styles: { halign: "center" },
        },
      ],
    ],
    theme: "grid",
    showHead: "everyPage",
    tableWidth: contentWidth,
    styles: {
      font: "helvetica",
      fontSize: 9.5,
      cellPadding: 6,
      lineColor: [226, 232, 240],
      lineWidth: 0.5,
      textColor: [51, 65, 85],
      valign: "middle",
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [26, 86, 149],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9,
      halign: "center",
      lineWidth: 0,
    },
    footStyles: {
      fillColor: [239, 246, 255],
      textColor: [26, 86, 149],
      fontStyle: "bold",
      fontSize: 9.5,
      lineWidth: 0,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 30, halign: "center" },
      1: { cellWidth: 169, halign: "left" },
      2: { cellWidth: 90, halign: "center" },
      3: { cellWidth: 125, halign: "left" },
      4: { cellWidth: 80, halign: "center" },
      5: { cellWidth: 85, halign: "center" },
      6: { cellWidth: 105, halign: "center" },
      7: { cellWidth: 85, halign: "center" },
    },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 7) {
        const isPaid = data.cell.raw === "Paid";
        data.cell.styles.textColor = isPaid ? [5, 150, 105] : [217, 119, 6];
        data.cell.styles.fontStyle = "bold";
      }
    },
    margin: { top: 96, right: margin, bottom: 44, left: margin },
  });

  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 30, pageWidth - margin, pageHeight - 30);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text("BHSquare  ·  Commission Report", margin, pageHeight - 15);
    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - margin,
      pageHeight - 15,
      { align: "right" },
    );
  }

  doc.save(`${filename}.pdf`);
  return true;
};

export const exportCommissionExcel = async ({
  items,
  title,
  entityLabel,
  entityKey,
  statusLabel,
  filename,
  getAmount,
  getRate,
}) => {
  if (!items.length) return false;

  const rows = buildRows({ items, entityKey, getAmount, getRate });
  const totals = buildTotals(rows);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "BHSquare";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(title.slice(0, 31));

  worksheet.columns = [
    { header: "SR NO.", key: "srNo", width: 8 },
    { header: "CUSTOMER NAME", key: "customer", width: 28 },
    { header: "CONTACT", key: "mobile", width: 18 },
    { header: entityLabel.toUpperCase(), key: "entity", width: 24 },
    { header: "SYSTEM TYPE", key: "system", width: 18 },
    { header: "CAPACITY (kW)", key: "capacity", width: 15 },
    { header: "RATE / kW", key: "rate", width: 14 },
    { header: "COMMISSION AMOUNT", key: "amount", width: 20 },
    { header: "STATUS", key: "status", width: 12 },
  ];

  rows.forEach((row) => worksheet.addRow(row));

  const headerRow = worksheet.getRow(1);
  headerRow.height = 26;
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1A5695" },
  };
  headerRow.alignment = { vertical: "middle", horizontal: "center" };

  worksheet.getColumn("capacity").numFmt = "0.00";
  worksheet.getColumn("rate").numFmt = '"₹"#,##0.00';
  worksheet.getColumn("amount").numFmt = '"₹"#,##0.00';

  rows.forEach((row, index) => {
    const statusCell = worksheet.getCell(`I${index + 2}`);
    const isPaid = row.status === "Paid";

    statusCell.font = {
      bold: true,
      color: { argb: isPaid ? "FF059669" : "FFD97706" },
    };
    statusCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: isPaid ? "FFECFDF5" : "FFFFFBEB" },
    };
    statusCell.alignment = { horizontal: "center" };
  });

  const totalRow = worksheet.addRow({
    customer: "TOTAL",
    capacity: totals.capacity,
    amount: totals.amount,
    status: `${rows.length} records`,
  });
  totalRow.font = { bold: true, color: { argb: "FF1A5695" } };
  totalRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFEFF6FF" },
  };
  totalRow.getCell("capacity").numFmt = "0.00";
  totalRow.getCell("amount").numFmt = '"₹"#,##0.00';
  totalRow.getCell("status").alignment = { horizontal: "center" };

  worksheet.views = [{ state: "frozen", ySplit: 1 }];
  worksheet.autoFilter = { from: "A1", to: "I1" };

  workbook.properties.title = `${title} - ${statusLabel}`;

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, `${filename}.xlsx`);
  return true;
};

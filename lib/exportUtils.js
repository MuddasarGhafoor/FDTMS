// lib/exportUtils.js
"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportToCSV(data, filename = "report.csv") {
  if (!data || data.length === 0) {
    alert("No data to export");
    return;
  }

  const headers = Object.keys(data[0]);
  const rows = data.map(row =>
    headers.map(h => `"${(row[h] ?? "").toString().replace(/"/g, '""')}"`).join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

export function exportToPDF(data, filename = "report.pdf", title) {
  if (!data || data.length === 0) {
    alert("No data to export");
    return;
  }

  const doc = new jsPDF({ orientation: "landscape", unit: "mm" });
  
  // Title
  doc.setFontSize(18);
  doc.setTextColor(40);
  doc.text(title, 14, 20);

  // Subtitle (optional)
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);

  const headers = Object.keys(data[0]);
  const body = data.map(row => headers.map(h => row[h] ?? ""));

  autoTable(doc, {
    head: [headers.map(h => h.replace(/_/g, " "))],
    body,
    startY: 35,
    theme: "grid",
    headStyles: { fillColor: [44, 62, 80], textColor: 255 },
    styles: { fontSize: 9, cellPadding: 3, overflow: "linebreak" },
    columnStyles: headers.reduce((acc, h, i) => {
      acc[i] = { cellWidth: "auto" };
      return acc;
    }, {}),
  });

  doc.save(filename);
}
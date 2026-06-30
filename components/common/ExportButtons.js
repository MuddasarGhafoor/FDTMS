// components/common/ExportButtons.js
"use client";

import { exportToCSV, exportToPDF } from "@/lib/exportUtils";

export default function ExportButtons({ data, filenameBase, title }) {
  const handleExportCSV = () => {
    if (!data || data.length === 0) return;
    exportToCSV(data, `${filenameBase}.csv`);
  };

  const handleExportPDF = () => {
    if (!data || data.length === 0) return;
    exportToPDF(data, `${filenameBase}.pdf`, title);
  };

  return (
    <div className="btn-download">
      <button
        onClick={handleExportCSV}
        className="button btn-csv"
        disabled={!data || data.length === 0}
      >
        <i className="fas fa-file-csv"></i>
        <span>Download CSV</span>
      </button>

      <button
        onClick={handleExportPDF}
        className="button btn-pdf"
        disabled={!data || data.length === 0}
      >
        <i className="fas fa-file-pdf"></i>
        <span>Download PDF</span>
      </button>
    </div>
  );
}
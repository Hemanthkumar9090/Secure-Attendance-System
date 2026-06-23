import * as XLSX from "xlsx";
import jsPDF from "jspdf";

export const exportToExcel = (data: any[], filename: string) => {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

export const exportToPDF = (data: any[], title: string, filename: string) => {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(title, 14, 20);
  
  if (data.length === 0) {
    doc.text("No data available", 14, 30);
    doc.save(`${filename}.pdf`);
    return;
  }
  
  doc.setFontSize(10);
  const headers = Object.keys(data[0]);
  let y = 30;
  
  // Quick manual table fallback since autotable might not be there
  doc.text(headers.join(" | "), 14, y);
  y += 6;
  
  data.forEach((row, index) => {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
    const rowValues = headers.map(h => String(row[h] || ""));
    doc.text(rowValues.join(" | "), 14, y);
    y += 6;
  });

  doc.save(`${filename}.pdf`);
};

export const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(","),
    ...data.map(row => headers.map(h => `"${String(row[h] || "").replace(/"/g, '""')}"`).join(","))
  ].join("\n");
  
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

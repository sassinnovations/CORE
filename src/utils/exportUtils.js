import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
// import 'jspdf-autotable';
import * as FileSaver from 'file-saver';
import {RECEIVE_PROCESS_PATH} from '@/routepaths.js';

export const exportData = (format,selectedItems,route,tabTitle) => {
  // eslint-disable-next-line no-debugger
debugger;
    const selectedData = selectedItems   
    // selectedData.forEach(item => delete item.id);
    const hideProperties = (obj, ...props) => {
      const newObj = { ...obj };      
      route.path === RECEIVE_PROCESS_PATH ? newObj['password'] = '' : null;
      props.forEach(prop => {
         delete newObj[prop];
      });
      return newObj;
  };
  const toXML = (obj, indent = "    ") => {
  let xml = "";
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === "object" && value !== null) {
      xml += `${indent}<${key}>\n`;
      xml += toXML(value, indent + "    ");
      xml += `${indent}</${key}>\n`;
    } else {
      xml += `${indent}<${key}>${value}</${key}>\n`;
    }
  }
  return xml;
};

  const modifiedData = selectedData.map(item => hideProperties(item, 'id'));
   if (selectedItems.length === 0) {
  alert('please select at least one record');
  return;
}

// ---------------------------
// EXCEL EXPORT
// ---------------------------

function flattenObject(obj, parentKey = '', result = {}) {
  for (const key in obj) {
    const newKey = parentKey ? `${parentKey}_${key}` : key;

    if (typeof obj[key] === 'object' && obj[key] !== null) {
      flattenObject(obj[key], newKey, result);
    } else {
      result[newKey] = obj[key];
    }
  }
  return result;
}

if (format === 'excel') {
  const flattenedData = modifiedData.map((item) => flattenObject(item));

  const worksheet = XLSX.utils.json_to_sheet(flattenedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
  XLSX.writeFile(workbook, `${tabTitle}.xlsx`);
}


// ---------------------------
// JSON EXPORT
// ---------------------------
else if (format === 'json') {
  const jsonData = JSON.stringify(modifiedData, null, 2);
  const blob = new Blob([jsonData], { type: 'application/json' });
  FileSaver.saveAs(blob, `${tabTitle}.json`);
}

// ---------------------------
// XML EXPORT (supports nested objects)
// ---------------------------
else if (format === 'xml') {

  let xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n<items>\n`;

  for (const item of modifiedData) {
    xmlContent += `  <item>\n`;
    xmlContent += toXML(item, "    ");
    xmlContent += `  </item>\n`;
  }

  xmlContent += `</items>`;

  const encodedUri = 'data:text/xml;charset=utf-8,' + encodeURIComponent(xmlContent);
  const link = document.createElement('a');
  link.href = encodedUri;
  link.download = `${tabTitle}.xml`;
  document.body.appendChild(link);
  link.click();
}


// ---------------------------
// PDF EXPORT
// ---------------------------
else if (format === 'pdf') {
  const doc = new jsPDF();
  doc.text('Table Data', 10, 10);

  doc.autoTable({
    head: [Object.keys(selectedData[0])],
    body: selectedData.map(item => Object.values(item))
  });

  doc.save(`${tabTitle}.pdf`);
}

// ---------------------------
// CSV EXPORT
// ---------------------------
else if (format === 'csv') {

  const headers = Object.keys(selectedData[0]).join(",") + "\n";

  const rows = selectedData
    .map(item => Object.values(item).join(","))
    .join("\n");

  const csvBlob = new Blob([headers + rows], { type: 'text/csv' });
  FileSaver.saveAs(csvBlob, `${tabTitle}.csv`);
}

  };


import { useEffect, useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const headers = [
  'Shipping Notice No.',
  'Shipping Notice Date',
  'Estimated Shipping Date',
  'Customer No.',
  'Ordering Customer (Abbrev.)',
  'Delivery Address',
  'Customer Item Name',
  'Order No.',
  'QTY',
  'Unit',
  'Unit Price',
  'Customer PO No.',
  'LOT',
  'Customer Item No./Spec',
  'Collection Term',
  'Collection Desc',
  'Name',
  'Shipping Order',
  'Debit Date',
  'Status',
  'Salesperson',
  'Department Name',
  'Item Code',
  'Item Name',
  'Shipping Notice Applied Quantity',
  'Actual Shipping Notice Quantity',
  'Brief Description',
  'Shipping Order',
  'Invoice No.',
  'Doc Date',
  'Invoice Date',
  'Trade Term',
  'Trade Desc'
];

const mapRow = (row) => [
  row.XMDGDOCNO,
  row.XMDGDOCDT,
  row.XMDG028,
  row.XMDG005,
  row.PMAAL004,
  row.XMDG017,
  row.PMAO009,
  row.XMDH001,
  row.CALC_QTY !== null && row.CALC_QTY !== undefined ? Number(row.CALC_QTY) : '',
  row.UNIT,
  row.XMDH023 !== null && row.XMDH023 !== undefined ? Number(row.XMDH023) : '',
  row.XMDA033,
  row.XMDH006_LAST6,
  row.PMAO010,
  row.XMDG008,
  row.OOIBL004,
  row.OOFA011,
  row.XMDKDOCNO,
  row.XMDK001,
  row.STATUS_DESC,
  row.XMDG002,
  row.OOEFL003,
  row.XMDH006,
  row.IMAAL003,
  row.XMDH016 !== null && row.XMDH016 !== undefined ? Number(row.XMDH016) : '',
  row.XMDH017 !== null && row.XMDH017 !== undefined ? Number(row.XMDH017) : '',
  row.OOFB011,
  row.ISAG002_LIST,
  row.ISAF011_LIST,
  row.ISAFDOCDT_LIST,
  row.ISAF014_LIST,
  row.XMDG009,
  row.OOCQL004
];

// ฟังก์ชันช่วยแปลงข้อความวันที่เป็น Timestamp เพื่อเปรียบเทียบลำดับเวลาได้ถูกต้อง
const parseComparableDate = (val) => {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();

  // รูปแบบ YYYY-MM-DD หรือ YYYY/MM/DD
  if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(trimmed)) {
    const t = Date.parse(trimmed);
    return Number.isNaN(t) ? null : t;
  }

  // รูปแบบ DD/MM/YYYY
  const dmyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmyMatch) {
    const [, dd, mm, yyyy] = dmyMatch;
    return new Date(Number(yyyy), Number(mm) - 1, Number(dd)).getTime();
  }

  return null;
};

function Axmr009() {
  const now = new Date();

  const formatDate = (date) => {
    return date.toLocaleDateString('en-CA'); // YYYY-MM-DD
  };

  const [startDate, setStartDate] = useState(formatDate(now));
  const [endDate, setEndDate] = useState(formatDate(now));
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [salesType, setSalesType] = useState('');

  // 🔹 State สำหรับ Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(100);

  // 🔹 State สำหรับการเรียงลำดับคอลัมน์ (Sorting)
  const [sortConfig, setSortConfig] = useState({ colIndex: null, direction: 'asc' });

  const handleStartChange = (value) => {
    setStartDate(value);
    if (endDate && value > endDate) {
      setEndDate(value);
    }
  };

  const handleEndChange = (value) => {
    if (startDate && value < startDate) {
      setEndDate(startDate);
    } else {
      setEndDate(value);
    }
  };

  // 🔹 ฟังก์ชันเมื่อคลิกหัวคอลัมน์ (asc -> desc -> คืนค่าเริ่มต้น)
  const handleSort = (colIndex) => {
    setSortConfig((prev) => {
      if (prev.colIndex === colIndex) {
        if (prev.direction === 'asc') {
          return { colIndex, direction: 'desc' };
        }
        return { colIndex: null, direction: 'asc' };
      }
      return { colIndex, direction: 'asc' };
    });
    setCurrentPage(1);
  };

  // เมื่อเปลี่ยน Filter ให้รีเซ็ตกลับไปหน้า 1 เสมอ
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, salesType]);

  useEffect(() => {
    setLoading(true);

    fetch(`http://192.168.111.19:3001/api/axmr009?startDate=${startDate}&endDate=${endDate}&salesType=${salesType}`)
      .then(async (res) => {
        const text = await res.text();
        try {
          return JSON.parse(text);
        } catch {
          throw new Error(text);
        }
      })
      .then((resData) => {
        if (Array.isArray(resData)) {
          setData(resData);
        } else {
          console.error('❌ API ไม่ได้ส่ง array:', resData);
          setData([]);
        }
      })
      .catch((err) => {
        console.error('Error fetching data:', err);
        setData([]);
      })
      .finally(() => setLoading(false));
  }, [startDate, endDate, salesType]);

  // 🌟 เรียงลำดับข้อมูลทั้งหมดก่อนนำไปแบ่งหน้า
  const sortedData = useMemo(() => {
    if (!Array.isArray(data)) return [];
    if (sortConfig.colIndex === null) return data;

    const { colIndex, direction } = sortConfig;
    const multiplier = direction === 'asc' ? 1 : -1;

    return data
      .map((row, index) => ({
        row,
        val: mapRow(row)[colIndex],
        index
      }))
      .sort((a, b) => {
        const valA = a.val;
        const valB = b.val;

        const isEmptyA = valA === null || valA === undefined || valA === '';
        const isEmptyB = valB === null || valB === undefined || valB === '';

        // ดันค่าว่างไปไว้ท้ายตารางเสมอ
        if (isEmptyA && isEmptyB) return a.index - b.index;
        if (isEmptyA) return 1;
        if (isEmptyB) return -1;

        // 1. เปรียบเทียบตัวเลข
        if (typeof valA === 'number' && typeof valB === 'number') {
          return valA !== valB ? (valA - valB) * multiplier : a.index - b.index;
        }

        // 2. เปรียบเทียบวันที่
        const dateA = parseComparableDate(valA);
        const dateB = parseComparableDate(valB);
        if (dateA !== null && dateB !== null) {
          return dateA !== dateB ? (dateA - dateB) * multiplier : a.index - b.index;
        }

        // 3. เปรียบเทียบข้อความและเลขเอกสาร
        const cmp = String(valA).localeCompare(String(valB), undefined, {
          numeric: true,
          sensitivity: 'base'
        });
        return cmp !== 0 ? cmp * multiplier : a.index - b.index;
      })
      .map((item) => item.row);
  }, [data, sortConfig]);

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = useMemo(() => {
    return sortedData.slice(indexOfFirstRow, indexOfLastRow);
  }, [sortedData, indexOfFirstRow, indexOfLastRow]);

  const totalPages = Math.ceil((sortedData.length || 0) / rowsPerPage);

  // 🌟 คำนวณผลรวม QTY ทั้งหมด (Grand Total)
  const totalAllQty = useMemo(() => {
    if (!Array.isArray(data)) return 0;
    return data.reduce((sum, row) => sum + (Number(row.CALC_QTY) || 0), 0);
  }, [data]);

  // 🌟 คำนวณราคาเฉลี่ยถ่วงน้ำหนัก AVG (SUMPRODUCT / SUM / 1000)
  const weightedAvgPrice = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return 0;

    const totalAmount = data.reduce((sum, row) => {
      const qty = Number(row.CALC_QTY) || 0;
      const price = Number(row.XMDH023) || 0;
      return sum + (qty * price);
    }, 0);

    const totalQty = data.reduce((sum, row) => sum + (Number(row.CALC_QTY) || 0), 0);

    if (totalQty === 0) return 0;

    return (totalAmount / totalQty) / 1000;
  }, [data]);

  // 🌟 ฟังก์ชันดาวน์โหลด Excel พร้อมจัดตารางสวยงามอัตโนมัติ (อิงตามลำดับที่เรียงไว้)
  const exportToExcel = () => {
    if (!Array.isArray(sortedData) || sortedData.length === 0) {
      return alert('ไม่มีข้อมูลให้ดาวน์โหลด');
    }

    const mappedRows = sortedData.map(mapRow);

    // 1. แถว SUM (มี Date Printed อยู่ฝั่งซ้าย + SUM และผลรวม QTY อยู่ตรงช่อง)
    const excelSumRow = Array(headers.length).fill('');
    excelSumRow[0] = '(AXMR009)';
    excelSumRow[1] = 'Date Printed:';
    excelSumRow[2] = now.toLocaleDateString() + ' ' + now.toLocaleTimeString();
    excelSumRow[7] = 'SUM';
    excelSumRow[8] = Number(totalAllQty.toFixed(2));

    // 2. แถว AVG (AVG อยู่ใต้ SUM และผลรวมเฉลี่ยอยู่ใต้ผลรวม SUM ในช่อง QTY พอดี)
    const excelAvgRow = Array(headers.length).fill('');
    excelAvgRow[7] = 'AVG';
    excelAvgRow[8] = Number(weightedAvgPrice.toFixed(2));

    const worksheetData = [
      ['THAI SHINKONG INDUSTRY CORPORATION LTD.'],
      ['Shipping Notice Details'],
      [''],
      headers,
      ...mappedRows,
      [''],        // เว้น 1 บรรทัดว่าง
      excelSumRow, // แถว SUM + Date Printed
      excelAvgRow  // แถว AVG ใต้ SUM
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // ✨ 1. ตั้งค่า AutoFilter ที่แถวหัวตาราง (Row 4 -> index 3)
   // const lastColLetter = XLSX.utils.encode_col(headers.length - 1);
    //worksheet['!autofilter'] = { ref: `A4:${lastColLetter}${4 + mappedRows.length}` };

    // ✨ 2. รวมเซลล์ (Merge Cells) สำหรับชื่อบริษัทและชื่อรายงานด้านบนให้สวยงาม
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }, // THAI SHINKONG INDUSTRY CORPORATION LTD.
      { s: { r: 1, c: 0 }, e: { r: 1, c: 4 } }  // Shipping Notice Details
    ];

    // ✨ 3. จัดรูปแบบตัวเลข (Number Format #,##0.00) สำหรับคอลัมน์ตัวเลข และแถว SUM / AVG
    const numericCols = [8, 10, 24, 25]; // QTY, Unit Price, Applied Qty, Actual Qty
    const startDataRow = 4; // แถวข้อมูลเริ่มที่ index 4 (บรรทัดที่ 5 ใน Excel)
    const endDataRow = startDataRow + mappedRows.length - 1;
    const sumRowIdx = endDataRow + 2;
    const avgRowIdx = endDataRow + 3;

    for (let r = startDataRow; r <= endDataRow; r++) {
      numericCols.forEach((c) => {
        const cellAddress = XLSX.utils.encode_cell({ r, c });
        const cell = worksheet[cellAddress];
        if (cell && typeof cell.v === 'number') {
          cell.z = '#,##0.00';
        }
      });
    }

    // ฟอร์แมตตัวเลขให้ช่องผลรวม SUM และ AVG
    const sumCell = worksheet[XLSX.utils.encode_cell({ r: sumRowIdx, c: 8 })];
    if (sumCell) sumCell.z = '#,##0.00';

    const avgCell = worksheet[XLSX.utils.encode_cell({ r: avgRowIdx, c: 8 })];
    if (avgCell) avgCell.z = '#,##0.00';

    // ✨ 4. คำนวณความกว้างคอลัมน์อัตโนมัติ (Auto-fit Column Widths) ไม่ให้ตัวหนังสือโดนตัด
    worksheet['!cols'] = headers.map((header, colIdx) => {
      let maxLen = String(header).length;

      mappedRows.forEach((row) => {
        const val = row[colIdx];
        if (val !== null && val !== undefined) {
          const strLen = typeof val === 'number'
            ? val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).length
            : String(val).length;
          if (strLen > maxLen) maxLen = strLen;
        }
      });

      // เผื่อความกว้างสำหรับแถว SUM / Date Printed
      if (colIdx === 2 && excelSumRow[2].length > maxLen) {
        maxLen = excelSumRow[2].length;
      }
      if (colIdx === 8) {
        maxLen = Math.max(maxLen, 14);
      }

      return { wch: Math.min(Math.max(maxLen + 4, 12), 45) };
    });

    // ✨ 5. กำหนดความสูงของแถว (Row Heights) ให้ดูโปร่งอ่านง่าย
    const rowsConfig = [];
    rowsConfig[0] = { hpt: 24 }; // ชื่อบริษัท
    rowsConfig[1] = { hpt: 20 }; // ชื่อรายงาน
    rowsConfig[3] = { hpt: 26 }; // หัวตาราง
    rowsConfig[sumRowIdx] = { hpt: 22 }; // แถว SUM
    rowsConfig[avgRowIdx] = { hpt: 22 }; // แถว AVG
    worksheet['!rows'] = rowsConfig;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

    const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

    saveAs(
      new Blob([wbout]),
      `AXMR009_${startDate}_to_${endDate}_${salesType || 'ALL'}.xlsx`
    );
  };

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Prompt", "Thonburi", sans-serif',
      padding: '32px 24px',
      maxWidth: '1940px',
      margin: '0 auto',
      backgroundColor: 'var(--bg-color)',
      color: 'var(--text-color)',
      minHeight: '100vh',
      boxSizing: 'border-box',
      transition: 'background-color 0.15s ease, color 0.15s ease'
    }}>
      {/* Header Section */}
      <div style={{
        marginBottom: '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        backgroundColor: 'var(--card-bg)',
        padding: '24px 32px',
        borderRadius: '16px',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        border: '1px solid var(--border-color)',
        transition: 'background-color 0.15s ease, border-color 0.15s ease'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 4px 10px rgba(5, 150, 105, 0.3)'
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13"></rect>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
              <circle cx="5.5" cy="18.5" r="2.5"></circle>
              <circle cx="18.5" cy="18.5" r="2.5"></circle>
            </svg>
          </div>
          <div>
            <h2 style={{
              fontSize: '22px',
              fontWeight: '700',
              color: 'var(--text-color)',
              margin: '0 0 4px 0',
              letterSpacing: '-0.3px'
            }}>
              AXMR009 REPORT
            </h2>
            <p style={{ color: 'var(--text-color)', opacity: 0.7, fontSize: '13px', margin: 0, fontWeight: '400' }}>
              ระบบรายงานใบส่งสินค้า / Shipping Notice Details
            </p>
          </div>
        </div>

        <div style={{
          fontSize: '13px',
          color: 'var(--text-color)',
          backgroundColor: 'var(--bg-color)',
          padding: '8px 16px',
          borderRadius: '20px',
          fontWeight: '500',
          border: '1px solid var(--border-color)',
          transition: 'background-color 0.15s ease, border-color 0.15s ease'
        }}>
          รายการทั้งหมด: <strong style={{ color: 'var(--text-color)' }}>{data.length}</strong> รายการ
        </div>
      </div>

      {/* Filter Card */}
      <div style={{
        backgroundColor: 'var(--card-bg)',
        padding: '24px',
        borderRadius: '16px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        gap: '20px',
        marginBottom: '24px',
        border: '1px solid var(--border-color)',
        transition: 'background-color 0.15s ease, border-color 0.15s ease'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-color)' }}>Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => handleStartChange(e.target.value)}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              fontSize: '14px',
              outline: 'none',
              backgroundColor: 'var(--bg-color)',
              color: 'var(--text-color)',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-color)' }}>End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => handleEndChange(e.target.value)}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              fontSize: '14px',
              outline: 'none',
              backgroundColor: 'var(--bg-color)',
              color: 'var(--text-color)',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-color)' }}>Sales Type</label>
          <select
            name="salesType"
            value={salesType}
            onChange={(e) => setSalesType(e.target.value)}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              fontSize: '14px',
              outline: 'none',
              backgroundColor: 'var(--bg-color)',
              color: 'var(--text-color)',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
          >
            <option value="" style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-color)' }}>-- All --</option>
            <option value="DOMESTIC" style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-color)' }}>Domestic</option>
            <option value="EXPORT" style={{ backgroundColor: 'var(--card-bg)', color: 'var(--text-color)' }}>Export</option>
          </select>
        </div>

        <div style={{ marginLeft: 'auto' }}>
          <button
            onClick={exportToExcel}
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
              color: 'white',
              border: 'none',
              padding: '11px 22px',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 12px rgba(5, 150, 105, 0.35)',
              transition: 'all 0.2s ease-in-out'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(5, 150, 105, 0.45)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.35)';
            }}
            onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.97)'}
            onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Export Excel
          </button>
        </div>
      </div>

      {/* Content Section */}
      <div style={{
        backgroundColor: 'var(--card-bg)',
        borderRadius: '16px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.02)',
        border: '1px solid var(--border-color)',
        overflow: 'hidden',
        transition: 'background-color 0.15s ease, border-color 0.15s ease'
      }}>
        {loading ? (
          <div style={{ padding: '80px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '3px solid var(--border-color)',
              borderTop: '3px solid #2563eb',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite'
            }}></div>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
            <div>
              <p style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: '600', color: 'var(--text-color)' }}>กำลังโหลดข้อมูล...</p>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-color)', opacity: 0.7 }}>正在載入資料，請稍候...</p>
            </div>
          </div>
        ) : !Array.isArray(data) || data.length === 0 ? (
          <div style={{ padding: '80px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              backgroundColor: 'var(--bg-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-color)',
              opacity: 0.8,
              marginBottom: '4px'
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                <line x1="8" y1="11" x2="14" y2="11"></line>
              </svg>
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '600', color: 'var(--text-color)' }}>ไม่พบข้อมูล กรุณาตรวจสอบเดือนและปีอีกครั้ง</h4>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-color)', opacity: 0.7 }}>未找到資料，請再次檢查月份和年份。</p>
            </div>
          </div>
        ) : (
          <>
            <div style={{
              maxHeight: '66vh',
              overflowX: 'auto',
              overflowY: 'auto'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800, textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-color)' }}>
                    {headers.map((h, i) => {
                      const isSorted = sortConfig.colIndex === i;

                      return (
                        <th
                          key={i}
                          onClick={() => handleSort(i)}
                          title="คลิกเพื่อเรียงลำดับข้อมูล"
                          style={{
                            position: 'sticky',
                            top: 0,
                            backgroundColor: 'var(--bg-color)',
                            backgroundImage: isSorted
                              ? 'linear-gradient(rgba(16, 185, 129, 0.12), rgba(16, 185, 129, 0.12))'
                              : 'none',
                            color: isSorted ? '#059669' : 'var(--text-color)',
                            borderBottom: isSorted ? '2px solid #10b981' : '2px solid var(--border-color)',
                            borderRight: '1px solid var(--border-color)',
                            padding: '14px 16px',
                            fontSize: '12px',
                            fontWeight: '700',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            whiteSpace: 'nowrap',
                            zIndex: 2,
                            cursor: 'pointer',
                            userSelect: 'none',
                            transition: 'background-color 0.15s ease, color 0.15s ease'
                          }}
                        >
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <span>{h}</span>
                            <span style={{
                              fontSize: '11px',
                              opacity: isSorted ? 1 : 0.35,
                              color: isSorted ? '#059669' : 'var(--text-color)'
                            }}>
                              {isSorted ? (sortConfig.direction === 'asc' ? '▲' : '▼') : '⇅'}
                            </span>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {currentRows.map((row, idx) => {
                    const rowBgColor = idx % 2 === 0 ? 'var(--card-bg)' : 'var(--bg-color)';

                    return (
                      <tr
                        key={row.XMDGDOCNO ? `${row.XMDGDOCNO}_${row.XMDH001 || ''}_${idx}` : idx}
                        style={{
                          backgroundColor: rowBgColor,
                          transition: 'background-color 0.15s ease'
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--border-color)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.backgroundColor = rowBgColor;
                        }}
                      >
                        {mapRow(row).map((value, i) => {
                          const isNumericCol = [8, 10, 24, 25].includes(i);
                          const displayVal = isNumericCol && typeof value === 'number'
                            ? value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                            : (value !== null && value !== undefined ? String(value) : '');

                          return (
                            <td
                              key={i}
                              style={{
                                borderBottom: '1px solid var(--border-color)',
                                borderRight: '1px solid var(--border-color)',
                                padding: '12px 16px',
                                fontSize: '13px',
                                color: 'var(--text-color)',
                                whiteSpace: 'nowrap',
                                textAlign: isNumericCol ? 'right' : 'left',
                                fontVariantNumeric: isNumericCol ? 'tabular-nums' : 'normal'
                              }}
                            >
                              {displayVal}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>

                {/* 🌟 Footer ดีไซน์ทึบ 100% (Solid Colors) */}
                <tfoot>
                  {/* แถวที่ 1: SUM QTY */}
                  <tr style={{ backgroundColor: 'var(--bg-color)' }}>
                    <td colSpan={8} style={{
                      position: 'sticky',
                      bottom: '41px',
                      zIndex: 11,
                      backgroundColor: 'var(--bg-color)',
                      padding: '10px 16px',
                      textAlign: 'right',
                      borderTop: '2px solid #10b981',
                      borderRight: '1px solid var(--border-color)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), 0 -3px 6px rgba(0,0,0,0.02)'
                    }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 12px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: '700',
                        letterSpacing: '0.4px',
                        color: '#047857',
                        backgroundColor: 'var(--bg-color)',
                        border: '1px solid #10b981'
                      }}>
                        <span>∑</span> SUM QTY :
                      </span>
                    </td>
                    <td style={{
                      position: 'sticky',
                      bottom: '41px',
                      zIndex: 11,
                      backgroundImage: 'linear-gradient(rgba(16, 185, 129, 0.08), rgba(16, 185, 129, 0.08))',
                      backgroundColor: 'var(--bg-color)',
                      padding: '10px 16px',
                      fontSize: '14px',
                      fontWeight: '800',
                      color: '#0f9d58',
                      textAlign: 'right',
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                      borderTop: '2px solid #10b981',
                      borderRight: '1px solid var(--border-color)'
                    }}>
                      {totalAllQty.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td colSpan={headers.length - 9} style={{
                      position: 'sticky',
                      bottom: '41px',
                      zIndex: 11,
                      padding: '10px 16px',
                      borderTop: '2px solid var(--border-color)',
                      backgroundColor: 'var(--bg-color)',
                      borderRight: '1px solid var(--border-color)'
                    }}></td>
                  </tr>

                  {/* แถวที่ 2: AVG */}
                  <tr style={{ backgroundColor: 'var(--bg-color)' }}>
                    <td colSpan={8} style={{
                      position: 'sticky',
                      bottom: 0,
                      zIndex: 11,
                      backgroundColor: 'var(--bg-color)',
                      padding: '10px 16px',
                      textAlign: 'right',
                      borderTop: '1px dashed var(--border-color)',
                      borderRight: '1px solid var(--border-color)',
                      boxShadow: '0 -4px 10px rgba(0, 0, 0, 0.04)'
                    }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 12px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: '700',
                        letterSpacing: '0.4px',
                        color: '#1d4ed8',
                        backgroundColor: 'var(--bg-color)',
                        border: '1px solid #2563eb'
                      }}>
                        <span>Ø</span> AVG :
                      </span>
                    </td>
                    <td style={{
                      position: 'sticky',
                      bottom: 0,
                      zIndex: 11,
                      backgroundImage: 'linear-gradient(rgba(37, 99, 235, 0.08), rgba(37, 99, 235, 0.08))',
                      backgroundColor: 'var(--bg-color)',
                      padding: '10px 16px',
                      fontSize: '14px',
                      fontWeight: '800',
                      color: '#1a73e8',
                      textAlign: 'right',
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                      borderTop: '1px dashed rgba(37, 99, 235, 0.3)',
                      borderRight: '1px solid var(--border-color)'
                    }}>
                      {weightedAvgPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td colSpan={headers.length - 9} style={{
                      position: 'sticky',
                      bottom: 0,
                      zIndex: 11,
                      padding: '10px 16px',
                      borderTop: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-color)',
                      borderRight: '1px solid var(--border-color)'
                    }}></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Pagination Footer */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 24px',
                borderTop: '1px solid var(--border-color)',
                backgroundColor: 'var(--card-bg)',
                flexWrap: 'wrap',
                gap: '12px',
                transition: 'background-color 0.15s ease, border-color 0.15s ease'
              }}>
                <div style={{ fontSize: '13px', color: 'var(--text-color)', opacity: 0.8 }}>
                  Page <strong style={{ color: 'var(--text-color)' }}>{currentPage}</strong> of <strong style={{ color: 'var(--text-color)' }}>{totalPages}</strong> (Showing {rowsPerPage} rows per page)
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                      backgroundColor: currentPage === 1 ? 'var(--bg-color)' : 'var(--card-bg)',
                      color: currentPage === 1 ? 'var(--border-color)' : 'var(--text-color)',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                      backgroundColor: currentPage === totalPages ? 'var(--bg-color)' : 'var(--card-bg)',
                      color: currentPage === totalPages ? 'var(--border-color)' : 'var(--text-color)',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Axmr009;

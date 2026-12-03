import { useEffect, useState } from 'react';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

function Aist310() {
  const now = new Date();

  const formatDate = (date) => {
    return date.toLocaleDateString('en-CA'); // YYYY-MM-DD
  };

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState(formatDate(now));
  const [endDate, setEndDate] = useState(formatDate(now));

  // 🔹 เพิ่ม State สำหรับ Pagination (แสดงหน้าละ 100 แถว)
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(100);

  // เมื่อเปลี่ยนช่วงวันที่ ให้รีเซ็ตกลับไปหน้า 1 เสมอ
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate]);

  const handleStartChange = (value) => {
    setStartDate(value);
    if (endDate && new Date(value) > new Date(endDate)) {
      setEndDate(value);
    }
  };

  const handleEndChange = (value) => {
    if (startDate && new Date(value) < new Date(startDate)) {
      setEndDate(startDate);
    } else {
      setEndDate(value);
    }
  };

  const headers = [
    'DATE',
    'INV. NO.',
    'DESCRIPTION',
    'ITEM CODE',
    'TAX REGISTER NUMBER',
    'BRANCH NO.',
    'CUSTOMER NAME',
    'CODE CUSTOMER',
    'UNIT PRICE',
    'SALES INCOME AMOUNT',
    'SALES VAT(7%)',
    'TOTAL AMOUNT',
    'SALES QTY(MT)',
    'Shipping Notice No.',
    'Unit',
    'Customer PO No.',
    'RATE USD',
    'CONVERTED AMOUNT',
    'ITEM NO.',
    'Product Category',
    'Inv. Group',
  ];

  const mapRow = (row) => [
    row.FORMATTED_DATE,
    row.ISAF011,
    row.ISAG017,
    row.PMAO010,
    row.ISAF022,
    row.BRANCH_NO,
    row.ISAF021,
    row.ISAF002,
    row.ISAG101 !== null && row.ISAG101 !== undefined && row.ISAG101 !== '' && !isNaN(Number(row.ISAG101))
      ? Number(row.ISAG101)
      : row.ISAG101,
    row.ISAG103,
    row.ISAG104,
    row.ISAG105,
    row.ISAG004,
    row.XMDL001,
    row.UNIT,
    row.XMDA033,
    row.OOAN005,
    row.RATEXX,
    row.ISAG009,
    row.IMAA009,
    row.IMAF051
  ];

  useEffect(() => {
    setLoading(true);

    fetch(`http://192.168.111.19:3001/api/aist310?startDate=${startDate}&endDate=${endDate}`)
      .then((res) => res.json())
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
  }, [startDate, endDate]);

  // 🔹 คำนวณตัดแบ่งแถวสำหรับ Pagination
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = Array.isArray(data) ? data.slice(indexOfFirstRow, indexOfLastRow) : [];
  const totalPages = Math.ceil((data?.length || 0) / rowsPerPage);

  const exportToExcel = async () => {
    if (!Array.isArray(data) || data.length === 0) {
      return alert('ไม่มีข้อมูลให้ดาวน์โหลด');
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Data');

    // 1. เพิ่มแถวหัวคอลัมน์
    const headerRow = worksheet.addRow(headers);
    headerRow.height = 26;

    // 2. ใส่สีและสไตล์ให้หัวคอลัมน์
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF3730A3' }, // สีน้ำเงินเข้มเข้ากับธีมปุ่ม
      };
      cell.font = {
        name: 'Calibri',
        size: 11,
        bold: true,
        color: { argb: 'FFFFFFFF' }, // ตัวหนังสือสีขาว
      };
      cell.alignment = {
        vertical: 'middle',
        horizontal: 'center',
      };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });

    // 3. เพิ่มแถวข้อมูล
    data.forEach((row) => {
      const values = mapRow(row).map((v, idx) => {
        if (v === null || v === undefined || v === '') return '';

        // index 8 คือคอลัมน์ 'UNIT PRICE' (row.ISAG101)
        if (idx === 8) {
          const cleaned = String(v).replace(/,/g, '').trim();
          const num = Number(cleaned);
          if (cleaned !== '' && !isNaN(num)) {
            return num;
          }
        }

        return v;
      });

      const dataRow = worksheet.addRow(values);

      dataRow.eachCell((cell) => {
        cell.font = {
          name: 'Calibri',
          size: 11,
          color: { argb: 'FF0F172A' },
        };
        cell.alignment = {
          vertical: 'middle',
          horizontal: typeof cell.value === 'number' ? 'right' : 'left',
        };
        // col 9 คือคอลัมน์ 'UNIT PRICE'
        if (cell.col === 9 && typeof cell.value === 'number') {
          cell.numFmt = '#,##0.00';
        }
        cell.border = {
          bottom: { style: 'hair', color: { argb: 'FFE2E8F0' } },
          left: { style: 'hair', color: { argb: 'FFE2E8F0' } },
          right: { style: 'hair', color: { argb: 'FFE2E8F0' } },
        };
      });
    });

    // 4. ปรับความกว้างคอลัมน์ให้พอดีกับข้อมูล
    worksheet.columns.forEach((column) => {
      let maxLength = 10;
      column.eachCell({ includeEmpty: true }, (cell) => {
        const text = cell.value !== null && cell.value !== undefined ? String(cell.value) : '';
        maxLength = Math.max(maxLength, text.length);
      });
      column.width = Math.min(Math.max(maxLength + 4, 12), 45);
    });

    // ตรึงแถวหัวตาราง
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    // 5. สร้างไฟล์และดาวน์โหลด
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      `AIST310_${startDate}_to_${endDate}.xlsx`
    );
  };

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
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
            background: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)'
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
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
              AIST310 REPORT
            </h2>
            <p style={{ color: 'var(--text-color)', opacity: 0.7, fontSize: '13px', margin: 0, fontWeight: '400' }}>
              ระบบรายงานข้อมูลการขายสินค้าและรายได้ (Sales Income Report)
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

        <div style={{ marginLeft: 'auto' }}>
          <button
            onClick={exportToExcel}
            style={{
              background: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)',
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
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.35)',
              transition: 'all 0.2s ease-in-out'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(79, 70, 229, 0.45)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(79, 70, 229, 0.35)';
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
              <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '600', color: 'var(--text-color)' }}>ไม่พบข้อมูล กรุณาตรวจสอบช่วงเวลาอีกครั้ง</h4>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-color)', opacity: 0.7 }}>未找到資料，請再次檢查日期範圍。</p>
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
                    {headers.map((h, i) => (
                      <th
                        key={i}
                        style={{
                          position: 'sticky',
                          top: 0,
                          backgroundColor: 'var(--bg-color)',
                          color: 'var(--text-color)',
                          borderBottom: '2px solid var(--border-color)',
                          borderRight: '1px solid var(--border-color)',
                          padding: '14px 16px',
                          fontSize: '12px',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          whiteSpace: 'nowrap',
                          zIndex: 2
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentRows.map((row, idx) => {
                    const rowBgColor = idx % 2 === 0 ? 'var(--card-bg)' : 'var(--bg-color)';

                    return (
                      <tr
                        key={idx}
                        style={{
                          backgroundColor: rowBgColor,
                          transition: 'background-color 0.15s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--border-color)'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = rowBgColor}
                      >
                        {mapRow(row).map((value, i) => (
                          <td
                            key={i}
                            style={{
                              borderBottom: '1px solid var(--border-color)',
                              borderRight: '1px solid var(--border-color)',
                              padding: '12px 16px',
                              fontSize: '13px',
                              color: 'var(--text-color)',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {value !== null && value !== undefined ? String(value) : ''}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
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

export default Aist310;
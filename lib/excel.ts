import * as XLSX from 'xlsx';
import type {
  ImportStudentsResult,
  Student,
  StudentAttendanceRow,
} from '@/types';
import {
  STATUS_META,
  formatLockerNumber,
  normalizeVietnamese,
} from './status';

function sanitizeFileSegment(segment: string): string {
  return segment.replace(/[^a-zA-Z0-9_-]/g, '');
}

function buildExportRows(rows: StudentAttendanceRow[]) {
  return rows.map((item, idx) => ({
    STT: idx + 1,
    MaHS: item.student.maHS,
    HoTen: item.student.hoTen,
    SoTu: formatLockerNumber(item.student.soTu),
    MaTrangThai: item.record.status,
    TrangThai: STATUS_META[item.record.status].label,
    GioVao: item.record.checkinTime ?? '',
    GioNhanLai: item.record.returnTime ?? '',
    GhiChu: item.record.note ?? '',
  }));
}

/**
 * Xuất báo cáo điểm danh ra file Excel (.xlsx) với tên tự động: diemdanh-thaydiep_<Lop>_<Ngay>.xlsx
 */
export function exportAttendanceToExcel(
  classId: string,
  date: string,
  rows: StudentAttendanceRow[]
): string {
  const data = buildExportRows(rows);
  const worksheet = XLSX.utils.json_to_sheet(data);

  worksheet['!cols'] = [
    { wch: 6 },  // STT
    { wch: 14 }, // MaHS
    { wch: 28 }, // HoTen
    { wch: 8 },  // SoTu
    { wch: 14 }, // MaTrangThai
    { wch: 18 }, // TrangThai
    { wch: 12 }, // GioVao
    { wch: 14 }, // GioNhanLai
    { wch: 28 }, // GhiChu
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `Lop_${sanitizeFileSegment(classId)}`);

  const fileName = `diemdanh-thaydiep_${sanitizeFileSegment(classId)}_${sanitizeFileSegment(date)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
  return fileName;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Xuất báo cáo điểm danh ra file CSV chuẩn UTF-8 có BOM (\uFEFF) để mở trực tiếp trên Excel không lỗi dấu tiếng Việt.
 * Tên file tự động: diemdanh-thaydiep_<Lop>_<Ngay>.csv
 */
export function exportAttendanceToCsv(
  classId: string,
  date: string,
  rows: StudentAttendanceRow[]
): string {
  const headers = [
    'STT',
    'MaHS',
    'HoTen',
    'SoTu',
    'MaTrangThai',
    'TrangThai',
    'GioVao',
    'GioNhanLai',
    'GhiChu',
  ];

  const dataRows = buildExportRows(rows).map((r) =>
    [
      r.STT,
      r.MaHS,
      r.HoTen,
      r.SoTu,
      r.MaTrangThai,
      r.TrangThai,
      r.GioVao,
      r.GioNhanLai,
      r.GhiChu,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csvContent = `\uFEFF${headers.join(',')}\r\n${dataRows.join('\r\n')}\r\n`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const fileName = `diemdanh-thaydiep_${sanitizeFileSegment(classId)}_${sanitizeFileSegment(date)}.csv`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return fileName;
}

/**
 * Tải file Excel mẫu nhập danh sách lớp (MaHS, HoTen, SoTu)
 */
export function downloadImportTemplate(classId: string): void {
  const sampleData = [
    { MaHS: `${classId}-001`, HoTen: 'Nguyễn Bảo An', SoTu: 1 },
    { MaHS: `${classId}-002`, HoTen: 'Trần Ngọc Khánh An', SoTu: 2 },
    { MaHS: `${classId}-003`, HoTen: 'Lê Minh Anh', SoTu: 3 },
  ];
  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  worksheet['!cols'] = [{ wch: 15 }, { wch: 28 }, { wch: 10 }];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'DanhSachLop');
  XLSX.writeFile(workbook, `mau_danh_sach_${sanitizeFileSegment(classId)}.xlsx`);
}

function findColumnValue(
  row: Record<string, unknown>,
  candidates: string[]
): string {
  for (const [rawKey, value] of Object.entries(row)) {
    const normalizedKey = normalizeVietnamese(rawKey).replace(/[^a-z0-9]/g, '');
    if (candidates.includes(normalizedKey)) {
      return String(value ?? '').trim();
    }
  }
  return '';
}

/**
 * Đọc file Excel (.xlsx, .xls) hoặc CSV danh sách lớp theo chuẩn cột: MaHS, HoTen, SoTu
 */
export async function parseStudentsFromFile(
  file: File,
  classId: string
): Promise<ImportStudentsResult> {
  const buffer = await file.arrayBuffer();
  const isCsv = file.name.toLowerCase().endsWith('.csv');

  let workbook: XLSX.WorkBook;
  if (isCsv) {
    const text = new TextDecoder('utf-8').decode(buffer);
    workbook = XLSX.read(text, { type: 'string' });
  } else {
    workbook = XLSX.read(buffer, { type: 'array' });
  }

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('Tệp không có trang tính (sheet) hợp lệ.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });

  if (rawRows.length === 0) {
    throw new Error('Tệp không có dữ liệu học sinh nào.');
  }

  const students: Student[] = [];
  const warnings: string[] = [];
  const usedSlots = new Set<number>();
  const usedCodes = new Set<string>();
  let skippedRows = 0;

  rawRows.forEach((row, index) => {
    const rowNumber = index + 2;
    const rawHoTen = findColumnValue(row, [
      'hoten',
      'hovaten',
      'tenhs',
      'tenhocsinh',
      'name',
      'fullname',
    ]);
    const rawMaHS = findColumnValue(row, [
      'mahs',
      'mahocsinh',
      'msv',
      'code',
      'id',
      'studentid',
    ]);
    const rawSoTu = findColumnValue(row, [
      'sotu',
      'otu',
      'sootu',
      'locker',
      'slot',
      'stt',
    ]);

    if (!rawHoTen && !rawMaHS) {
      skippedRows += 1;
      return;
    }

    if (!rawHoTen) {
      warnings.push(`Dòng ${rowNumber}: Thiếu cột HoTen, đã bỏ qua.`);
      skippedRows += 1;
      return;
    }

    let soTu = Number.parseInt(rawSoTu.replace(/[^0-9]/g, ''), 10);
    if (!Number.isFinite(soTu) || soTu < 1 || soTu > 50) {
      // Tự động cấp ô tủ trống tiếp theo trong phạm vi 1..50
      let nextFree = 1;
      while (usedSlots.has(nextFree) && nextFree <= 50) {
        nextFree += 1;
      }
      if (nextFree > 50) {
        warnings.push(
          `Dòng ${rowNumber} (${rawHoTen}): Đã vượt quá sức chứa 50 ô tủ, đã bỏ qua.`
        );
        skippedRows += 1;
        return;
      }
      if (rawSoTu) {
        warnings.push(
          `Dòng ${rowNumber} (${rawHoTen}): Số tủ "${rawSoTu}" ngoài khoảng 01–50, tự động gán vào ô ${formatLockerNumber(nextFree)}.`
        );
      }
      soTu = nextFree;
    } else if (usedSlots.has(soTu)) {
      let nextFree = 1;
      while (usedSlots.has(nextFree) && nextFree <= 50) {
        nextFree += 1;
      }
      if (nextFree > 50) {
        warnings.push(
          `Dòng ${rowNumber} (${rawHoTen}): Trùng ô tủ ${formatLockerNumber(soTu)} và hết ô trống, đã bỏ qua.`
        );
        skippedRows += 1;
        return;
      }
      warnings.push(
        `Dòng ${rowNumber} (${rawHoTen}): Trùng ô tủ ${formatLockerNumber(soTu)}, tự động chuyển sang ô ${formatLockerNumber(nextFree)}.`
      );
      soTu = nextFree;
    }

    let maHS = rawMaHS || `${classId}-${String(soTu).padStart(3, '0')}`;
    if (usedCodes.has(maHS.toUpperCase())) {
      maHS = `${maHS}-${soTu}`;
      warnings.push(
        `Dòng ${rowNumber} (${rawHoTen}): Trùng mã HS, tự động đổi thành ${maHS}.`
      );
    }

    usedSlots.add(soTu);
    usedCodes.add(maHS.toUpperCase());

    students.push({
      maHS,
      hoTen: rawHoTen,
      soTu,
      classId,
    });
  });

  if (students.length === 0) {
    throw new Error(
      'Không tìm thấy dòng hợp lệ. Vui lòng kiểm tra file có các cột: MaHS, HoTen, SoTu.'
    );
  }

  students.sort((a, b) => a.soTu - b.soTu);

  return {
    students,
    warnings,
    skippedRows,
  };
}

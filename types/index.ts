export type PhoneStatus = 'DA_GUI' | 'DA_TRA' | 'KHONG_MANG' | 'CHUA_GUI';

export type ViewMode = 'grid' | 'table';

export type FilterStatus = 'ALL' | PhoneStatus;

export type ScanMode = 'CHECKIN' | 'RETURN';

export interface ClassInfo {
  id: string;
  name: string;
  grade: number;
  homeroomTeacher: string;
  lockerCapacity: number;
}

export interface Student {
  maHS: string;
  hoTen: string;
  soTu: number;
  classId: string;
}

export interface AttendanceRecord {
  maHS: string;
  classId: string;
  date: string; // YYYY-MM-DD
  status: PhoneStatus;
  checkinTime: string | null; // HH:mm:ss
  returnTime: string | null; // HH:mm:ss
  note: string;
  updatedAt: string; // ISO string
}

export interface StudentAttendanceRow {
  student: Student;
  record: AttendanceRecord;
}

export interface AttendanceStats {
  total: number;
  checkedIn: number; // DA_GUI + DA_TRA + KHONG_MANG
  inLocker: number; // DA_GUI
  returned: number; // DA_TRA
  noPhone: number; // KHONG_MANG
  notSubmitted: number; // CHUA_GUI
  attendanceRate: number;
}

export interface ImportStudentsResult {
  students: Student[];
  warnings: string[];
  skippedRows: number;
}

export interface FeedbackMessage {
  id: number;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  detail?: string;
}

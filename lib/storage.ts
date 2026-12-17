import type { AttendanceRecord, ClassInfo, Student } from '@/types';
import {
  DEFAULT_CLASSES,
  createEmptyAttendanceRecord,
  createSeedAttendanceForToday,
  createSeedStudentsByClass,
} from './mockData';
import { getTodayDateString } from './status';

/**
 * Tầng Repository lưu trữ dữ liệu Điểm danh & Tủ điện thoại (`diemdanh-thaydiep`).
 * Mặc định sử dụng LocalStorageAttendanceRepository để triển khai tức thì lên Vercel (Zero-Config).
 * Để nâng cấp lên Supabase hoặc Vercel Postgres, chỉ cần tạo class mới implement
 * `AttendanceRepository` và trả về trong `getAttendanceRepository()`.
 */
export interface AttendanceRepository {
  getClasses(): Promise<ClassInfo[]>;
  getStudentsByClass(classId: string): Promise<Student[]>;
  saveStudentsForClass(classId: string, students: Student[]): Promise<void>;
  getAttendanceMap(
    classId: string,
    date: string
  ): Promise<Record<string, AttendanceRecord>>;
  upsertAttendanceRecord(record: AttendanceRecord): Promise<void>;
  bulkUpsertAttendanceRecords(
    classId: string,
    date: string,
    records: AttendanceRecord[]
  ): Promise<void>;
  resetToMockData(today?: string): Promise<void>;
}

const STORAGE_KEYS = {
  VERSION: 'diemdanh_thaydiep_v1_version',
  CLASSES: 'diemdanh_thaydiep_v1_classes',
  STUDENTS: 'diemdanh_thaydiep_v1_students',
  ATTENDANCE: 'diemdanh_thaydiep_v1_attendance',
} as const;

const CURRENT_SCHEMA_VERSION = '1.0.0';

function isBrowser(): boolean {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  );
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('[LocalStorageAttendanceRepository] Lỗi ghi dữ liệu:', error);
  }
}

function attendanceStorageKey(classId: string, date: string): string {
  return `${classId}__${date}`;
}

export class LocalStorageAttendanceRepository implements AttendanceRepository {
  private ensureSeeded(): void {
    if (!isBrowser()) return;
    const existingVersion = window.localStorage.getItem(STORAGE_KEYS.VERSION);
    const existingStudents = window.localStorage.getItem(STORAGE_KEYS.STUDENTS);

    if (existingVersion !== CURRENT_SCHEMA_VERSION || !existingStudents) {
      this.seedSync(getTodayDateString());
    }
  }

  private seedSync(today: string): void {
    const studentsByClass = createSeedStudentsByClass();
    const attendanceByKey = createSeedAttendanceForToday(studentsByClass, today);

    writeJson(STORAGE_KEYS.CLASSES, DEFAULT_CLASSES);
    writeJson(STORAGE_KEYS.STUDENTS, studentsByClass);
    writeJson(STORAGE_KEYS.ATTENDANCE, attendanceByKey);
    if (isBrowser()) {
      window.localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_SCHEMA_VERSION);
    }
  }

  async getClasses(): Promise<ClassInfo[]> {
    this.ensureSeeded();
    return readJson<ClassInfo[]>(STORAGE_KEYS.CLASSES, DEFAULT_CLASSES);
  }

  async getStudentsByClass(classId: string): Promise<Student[]> {
    this.ensureSeeded();
    const allStudents = readJson<Record<string, Student[]>>(
      STORAGE_KEYS.STUDENTS,
      {}
    );
    const list = allStudents[classId] ?? [];
    return [...list].sort((a, b) => a.soTu - b.soTu);
  }

  async saveStudentsForClass(
    classId: string,
    students: Student[]
  ): Promise<void> {
    this.ensureSeeded();
    const allStudents = readJson<Record<string, Student[]>>(
      STORAGE_KEYS.STUDENTS,
      {}
    );
    allStudents[classId] = [...students].sort((a, b) => a.soTu - b.soTu);
    writeJson(STORAGE_KEYS.STUDENTS, allStudents);
  }

  async getAttendanceMap(
    classId: string,
    date: string
  ): Promise<Record<string, AttendanceRecord>> {
    this.ensureSeeded();
    const students = await this.getStudentsByClass(classId);
    const allAttendance = readJson<
      Record<string, Record<string, AttendanceRecord>>
    >(STORAGE_KEYS.ATTENDANCE, {});
    const storedForDay =
      allAttendance[attendanceStorageKey(classId, date)] ?? {};

    const hydrated: Record<string, AttendanceRecord> = {};
    for (const student of students) {
      hydrated[student.maHS] =
        storedForDay[student.maHS] ?? createEmptyAttendanceRecord(student, date);
    }
    return hydrated;
  }

  async upsertAttendanceRecord(record: AttendanceRecord): Promise<void> {
    this.ensureSeeded();
    const allAttendance = readJson<
      Record<string, Record<string, AttendanceRecord>>
    >(STORAGE_KEYS.ATTENDANCE, {});
    const key = attendanceStorageKey(record.classId, record.date);
    if (!allAttendance[key]) {
      allAttendance[key] = {};
    }
    allAttendance[key][record.maHS] = record;
    writeJson(STORAGE_KEYS.ATTENDANCE, allAttendance);
  }

  async bulkUpsertAttendanceRecords(
    classId: string,
    date: string,
    records: AttendanceRecord[]
  ): Promise<void> {
    this.ensureSeeded();
    const allAttendance = readJson<
      Record<string, Record<string, AttendanceRecord>>
    >(STORAGE_KEYS.ATTENDANCE, {});
    const key = attendanceStorageKey(classId, date);
    if (!allAttendance[key]) {
      allAttendance[key] = {};
    }
    for (const record of records) {
      allAttendance[key][record.maHS] = record;
    }
    writeJson(STORAGE_KEYS.ATTENDANCE, allAttendance);
  }

  async resetToMockData(today: string = getTodayDateString()): Promise<void> {
    this.seedSync(today);
  }
}

let singletonRepo: AttendanceRepository | null = null;

export function getAttendanceRepository(): AttendanceRepository {
  if (!singletonRepo) {
    singletonRepo = new LocalStorageAttendanceRepository();
  }
  return singletonRepo;
}

'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  LayoutGrid,
  Table2,
  X,
} from 'lucide-react';
import type {
  AttendanceRecord,
  AttendanceStats,
  ClassInfo,
  FeedbackMessage,
  FilterStatus,
  ImportStudentsResult,
  PhoneStatus,
  ScanMode,
  Student,
  StudentAttendanceRow,
  ViewMode,
} from '@/types';
import { DEFAULT_CLASSES, createEmptyAttendanceRecord } from '@/lib/mockData';
import { getAttendanceRepository } from '@/lib/storage';
import {
  STATUS_META,
  formatLockerNumber,
  getCurrentTimeString,
  getNextPhoneStatus,
  getTodayDateString,
  normalizeVietnamese,
} from '@/lib/status';
import {
  exportAttendanceToCsv,
  exportAttendanceToExcel,
} from '@/lib/excel';
import { playBeep } from '@/lib/sound';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { StatsCards } from './StatsCards';
import { ControlBar } from './ControlBar';
import { ScannerBar } from './ScannerBar';
import { LockerGrid } from './LockerGrid';
import { AttendanceTable } from './AttendanceTable';
import { ConfirmModal } from './ConfirmModal';
import { ImportModal } from './ImportModal';

function resolveStudentFromScan(
  rawInput: string,
  students: Student[]
): { match?: Student; ambiguousCount?: number } {
  const trimmed = rawInput.trim();
  if (!trimmed) return {};

  // 1. Hỗ trợ chuỗi QR chuẩn Hệ sinh thái Thầy Điệp: LOP|STT|MA_HS|HO_TEN
  if (trimmed.includes('|')) {
    const parts = trimmed.split('|').map((p) => p.trim());
    const possibleCode = parts[2] ?? '';
    const possibleSlot = Number.parseInt(parts[1] ?? '', 10);

    if (possibleCode) {
      const byCode = students.find(
        (s) => s.maHS.toLowerCase() === possibleCode.toLowerCase()
      );
      if (byCode) return { match: byCode };
    }
    if (Number.isFinite(possibleSlot)) {
      const bySlot = students.find((s) => s.soTu === possibleSlot);
      if (bySlot) return { match: bySlot };
    }
  }

  // 2. Khớp chính xác Mã HS (không phân biệt hoa/thường)
  const lower = trimmed.toLowerCase();
  const exactByCode = students.find((s) => s.maHS.toLowerCase() === lower);
  if (exactByCode) return { match: exactByCode };

  // 3. Khớp số ô tủ (VD: "12", "012", "O12", "o 12")
  const slotMatch = trimmed.match(/^(?:o|ô)?\s*0*([1-9]|[1-4][0-9]|50)$/i);
  if (slotMatch) {
    const slotNum = Number.parseInt(slotMatch[1], 10);
    const bySlot = students.find((s) => s.soTu === slotNum);
    if (bySlot) return { match: bySlot };
  }

  // 4. Khớp theo tên hoặc mã HS gần đúng (bỏ dấu tiếng Việt)
  const normalized = normalizeVietnamese(trimmed);
  const candidates = students.filter(
    (s) =>
      normalizeVietnamese(s.maHS).includes(normalized) ||
      normalizeVietnamese(s.hoTen).includes(normalized)
  );

  if (candidates.length === 1) {
    return { match: candidates[0] };
  }
  if (candidates.length > 1) {
    return { ambiguousCount: candidates.length };
  }
  return {};
}

function buildUpdatedRecord(
  current: AttendanceRecord,
  nextStatus: PhoneStatus
): AttendanceRecord {
  const nowTime = getCurrentTimeString();
  const nowIso = new Date().toISOString();

  if (nextStatus === 'DA_GUI') {
    return {
      ...current,
      status: 'DA_GUI',
      checkinTime: current.checkinTime ?? nowTime,
      returnTime: null,
      updatedAt: nowIso,
    };
  }

  if (nextStatus === 'DA_TRA') {
    return {
      ...current,
      status: 'DA_TRA',
      checkinTime: current.checkinTime ?? nowTime,
      returnTime: nowTime,
      updatedAt: nowIso,
    };
  }

  if (nextStatus === 'KHONG_MANG') {
    return {
      ...current,
      status: 'KHONG_MANG',
      checkinTime: current.checkinTime ?? nowTime,
      returnTime: null,
      updatedAt: nowIso,
    };
  }

  return {
    ...current,
    status: 'CHUA_GUI',
    checkinTime: null,
    returnTime: null,
    updatedAt: nowIso,
  };
}

export function AttendanceApp() {
  const repo = useMemo(() => getAttendanceRepository(), []);
  const scannerInputRef = useRef<HTMLInputElement | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isHydrated, setIsHydrated] = useState(false);
  const [classes, setClasses] = useState<ClassInfo[]>(DEFAULT_CLASSES);
  const [selectedClassId, setSelectedClassId] = useState<string>('10A5');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceMap, setAttendanceMap] = useState<
    Record<string, AttendanceRecord>
  >({});

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scanMode, setScanMode] = useState<ScanMode>('CHECKIN');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [highlightedLocker, setHighlightedLocker] = useState<number | null>(
    null
  );
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    'RETURN_ALL' | 'RESET_MOCK' | null
  >(null);

  const showFeedback = useCallback(
    (type: FeedbackMessage['type'], title: string, detail?: string) => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
      setFeedback({
        id: Date.now(),
        type,
        title,
        detail,
      });
      feedbackTimerRef.current = setTimeout(() => {
        setFeedback(null);
      }, 4500);
    },
    []
  );

  const flashLocker = useCallback((soTu: number) => {
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }
    setHighlightedLocker(soTu);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedLocker(null);
    }, 1800);
  }, []);

  const loadClassData = useCallback(
    async (classId: string, date: string) => {
      const [clsList, studentList, recordsMap] = await Promise.all([
        repo.getClasses(),
        repo.getStudentsByClass(classId),
        repo.getAttendanceMap(classId, date),
      ]);
      setClasses(clsList);
      setStudents(studentList);
      setAttendanceMap(recordsMap);
    },
    [repo]
  );

  // Khởi tạo ngày hôm nay & nạp dữ liệu sau khi mount ở client
  useEffect(() => {
    let active = true;
    const today = getTodayDateString();

    const init = async () => {
      setSelectedDate(today);
      const [clsList, studentList, recordsMap] = await Promise.all([
        repo.getClasses(),
        repo.getStudentsByClass('10A5'),
        repo.getAttendanceMap('10A5', today),
      ]);
      if (!active) return;
      setClasses(clsList);
      setStudents(studentList);
      setAttendanceMap(recordsMap);
      setIsHydrated(true);
      requestAnimationFrame(() => {
        scannerInputRef.current?.focus();
      });
    };

    void init();

    return () => {
      active = false;
    };
  }, [repo]);

  // Nạp lại dữ liệu khi giáo viên đổi lớp hoặc đổi ngày
  useEffect(() => {
    if (!isHydrated || !selectedDate) return;
    let active = true;

    const refresh = async () => {
      const [studentList, recordsMap] = await Promise.all([
        repo.getStudentsByClass(selectedClassId),
        repo.getAttendanceMap(selectedClassId, selectedDate),
      ]);
      if (!active) return;
      setStudents(studentList);
      setAttendanceMap(recordsMap);
    };

    void refresh();
    return () => {
      active = false;
    };
  }, [isHydrated, repo, selectedClassId, selectedDate]);

  // Phím tắt "/" để focus nhanh vào ô quét QR/Barcode
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/') return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      event.preventDefault();
      scannerInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dọn timer khi unmount
  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const allRows: StudentAttendanceRow[] = useMemo(() => {
    return students.map((student) => ({
      student,
      record:
        attendanceMap[student.maHS] ??
        createEmptyAttendanceRecord(student, selectedDate || getTodayDateString()),
    }));
  }, [students, attendanceMap, selectedDate]);

  const stats: AttendanceStats = useMemo(() => {
    const total = allRows.length;
    let inLocker = 0;
    let returned = 0;
    let noPhone = 0;
    let notSubmitted = 0;

    for (const { record } of allRows) {
      if (record.status === 'DA_GUI') inLocker += 1;
      else if (record.status === 'DA_TRA') returned += 1;
      else if (record.status === 'KHONG_MANG') noPhone += 1;
      else notSubmitted += 1;
    }

    const checkedIn = inLocker + returned + noPhone;
    const attendanceRate = total > 0 ? (checkedIn / total) * 100 : 0;

    return {
      total,
      checkedIn,
      inLocker,
      returned,
      noPhone,
      notSubmitted,
      attendanceRate,
    };
  }, [allRows]);

  const filteredRows: StudentAttendanceRow[] = useMemo(() => {
    const normalizedQuery = normalizeVietnamese(searchQuery);
    return allRows.filter(({ student, record }) => {
      if (filterStatus !== 'ALL' && record.status !== filterStatus) {
        return false;
      }
      if (!normalizedQuery) return true;

      const lockerStr = formatLockerNumber(student.soTu);
      return (
        normalizeVietnamese(student.hoTen).includes(normalizedQuery) ||
        normalizeVietnamese(student.maHS).includes(normalizedQuery) ||
        lockerStr.includes(normalizedQuery) ||
        String(student.soTu) === normalizedQuery
      );
    });
  }, [allRows, filterStatus, searchQuery]);

  const activeClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) ?? classes[0],
    [classes, selectedClassId]
  );

  const handleSetStatus = useCallback(
    async (maHS: string, nextStatus: PhoneStatus) => {
      const student = students.find((s) => s.maHS === maHS);
      if (!student) return;
      const currentRecord =
        attendanceMap[maHS] ??
        createEmptyAttendanceRecord(student, selectedDate);
      const updated = buildUpdatedRecord(currentRecord, nextStatus);

      setAttendanceMap((prev) => ({ ...prev, [maHS]: updated }));
      await repo.upsertAttendanceRecord(updated);
    },
    [attendanceMap, repo, selectedDate, students]
  );

  const handleCycleLockerStatus = useCallback(
    async (maHS: string) => {
      const student = students.find((s) => s.maHS === maHS);
      if (!student) return;
      const currentRecord =
        attendanceMap[maHS] ??
        createEmptyAttendanceRecord(student, selectedDate);
      const nextStatus = getNextPhoneStatus(currentRecord.status);
      const updated = buildUpdatedRecord(currentRecord, nextStatus);

      setAttendanceMap((prev) => ({ ...prev, [maHS]: updated }));
      await repo.upsertAttendanceRecord(updated);
      flashLocker(student.soTu);
      showFeedback(
        nextStatus === 'CHUA_GUI' ? 'warning' : 'info',
        `Ô ${formatLockerNumber(student.soTu)} — ${student.hoTen}`,
        `Đã chuyển trạng thái sang "${STATUS_META[nextStatus].label}"`
      );
    },
    [attendanceMap, flashLocker, repo, selectedDate, showFeedback, students]
  );

  const handleUpdateNote = useCallback(
    async (maHS: string, note: string) => {
      const student = students.find((s) => s.maHS === maHS);
      if (!student) return;
      const currentRecord =
        attendanceMap[maHS] ??
        createEmptyAttendanceRecord(student, selectedDate);
      const updated: AttendanceRecord = {
        ...currentRecord,
        note,
        updatedAt: new Date().toISOString(),
      };

      setAttendanceMap((prev) => ({ ...prev, [maHS]: updated }));
      await repo.upsertAttendanceRecord(updated);
    },
    [attendanceMap, repo, selectedDate, students]
  );

  const handleScanSubmit = useCallback(
    async (rawInput: string) => {
      const { match, ambiguousCount } = resolveStudentFromScan(
        rawInput,
        students
      );

      if (!match) {
        if (soundEnabled) playBeep('error');
        if (ambiguousCount && ambiguousCount > 1) {
          showFeedback(
            'warning',
            `Có ${ambiguousCount} học sinh khớp với "${rawInput.trim()}"`,
            'Hãy nhập rõ Mã HS hoặc số ô tủ (01–50) rồi nhấn Enter.'
          );
        } else {
          showFeedback(
            'error',
            `Không tìm thấy học sinh "${rawInput.trim()}" trong ${activeClass?.name ?? selectedClassId}`,
            'Kiểm tra lại đúng lớp đang chọn hoặc nhập Mã HS / số ô tủ.'
          );
        }
        scannerInputRef.current?.select();
        return;
      }

      const currentRecord =
        attendanceMap[match.maHS] ??
        createEmptyAttendanceRecord(match, selectedDate);
      const targetStatus: PhoneStatus =
        scanMode === 'CHECKIN' ? 'DA_GUI' : 'DA_TRA';
      const nowTime = getCurrentTimeString();
      const nowIso = new Date().toISOString();

      const updated: AttendanceRecord =
        targetStatus === 'DA_GUI'
          ? {
              ...currentRecord,
              status: 'DA_GUI',
              checkinTime: nowTime,
              returnTime: null,
              updatedAt: nowIso,
            }
          : {
              ...currentRecord,
              status: 'DA_TRA',
              checkinTime: currentRecord.checkinTime ?? nowTime,
              returnTime: nowTime,
              updatedAt: nowIso,
            };

      setAttendanceMap((prev) => ({ ...prev, [match.maHS]: updated }));
      await repo.upsertAttendanceRecord(updated);

      if (soundEnabled) {
        playBeep(targetStatus === 'DA_GUI' ? 'success' : 'return');
      }

      flashLocker(match.soTu);
      setSearchQuery('');
      setFilterStatus('ALL');
      showFeedback(
        'success',
        targetStatus === 'DA_GUI'
          ? `Đã gửi tủ Ô ${formatLockerNumber(match.soTu)} — ${match.hoTen}`
          : `Đã trả điện thoại Ô ${formatLockerNumber(match.soTu)} — ${match.hoTen}`,
        `Mã HS: ${match.maHS} · Thời gian ghi nhận: ${nowTime}`
      );
      scannerInputRef.current?.focus();
    },
    [
      activeClass?.name,
      attendanceMap,
      flashLocker,
      repo,
      scanMode,
      selectedClassId,
      selectedDate,
      showFeedback,
      soundEnabled,
      students,
    ]
  );

  const handleConfirmReturnAll = useCallback(async () => {
    const nowTime = getCurrentTimeString();
    const nowIso = new Date().toISOString();
    const updatedRecords: AttendanceRecord[] = [];
    const nextMap: Record<string, AttendanceRecord> = { ...attendanceMap };

    for (const student of students) {
      const rec =
        attendanceMap[student.maHS] ??
        createEmptyAttendanceRecord(student, selectedDate);
      if (rec.status === 'DA_GUI') {
        const returnedRec: AttendanceRecord = {
          ...rec,
          status: 'DA_TRA',
          checkinTime: rec.checkinTime ?? nowTime,
          returnTime: nowTime,
          updatedAt: nowIso,
        };
        updatedRecords.push(returnedRec);
        nextMap[student.maHS] = returnedRec;
      }
    }

    if (updatedRecords.length > 0) {
      setAttendanceMap(nextMap);
      await repo.bulkUpsertAttendanceRecords(
        selectedClassId,
        selectedDate,
        updatedRecords
      );
      if (soundEnabled) playBeep('return');
      showFeedback(
        'success',
        `Đã trả điện thoại cho ${updatedRecords.length} học sinh ${activeClass?.name ?? selectedClassId}`,
        `Giờ trả đồng loạt: ${nowTime}`
      );
    }

    setConfirmAction(null);
    scannerInputRef.current?.focus();
  }, [
    activeClass?.name,
    attendanceMap,
    repo,
    selectedClassId,
    selectedDate,
    showFeedback,
    soundEnabled,
    students,
  ]);

  const handleConfirmResetMock = useCallback(async () => {
    const today = getTodayDateString();
    await repo.resetToMockData(today);
    setSelectedDate(today);
    setSelectedClassId('10A5');
    setFilterStatus('ALL');
    setSearchQuery('');
    await loadClassData('10A5', today);
    setConfirmAction(null);
    showFeedback(
      'info',
      'Đã khôi phục dữ liệu mẫu 6 lớp (10A5, 10A3, 11A4, 12A2, 12T2, 12T3)',
      'Sẵn sàng điểm danh mới trên lớp 10A5 (50 học sinh).'
    );
    scannerInputRef.current?.focus();
  }, [loadClassData, repo, showFeedback]);

  const handleImportStudents = useCallback(
    async (result: ImportStudentsResult) => {
      await repo.saveStudentsForClass(selectedClassId, result.students);
      const freshRecords = await repo.getAttendanceMap(
        selectedClassId,
        selectedDate
      );
      setStudents(result.students);
      setAttendanceMap(freshRecords);
      setFilterStatus('ALL');
      setSearchQuery('');

      const warningNote =
        result.warnings.length > 0
          ? `Lưu ý (${result.warnings.length}): ${result.warnings[0]}`
          : `Đã gán tự động vào sơ đồ tủ 01–${formatLockerNumber(result.students.length)}.`;

      showFeedback(
        'success',
        `Nhập thành công ${result.students.length} học sinh cho ${activeClass?.name ?? selectedClassId}`,
        warningNote
      );
    },
    [activeClass?.name, repo, selectedClassId, selectedDate, showFeedback]
  );

  const handleExportExcel = useCallback(() => {
    const fileName = exportAttendanceToExcel(
      selectedClassId,
      selectedDate || getTodayDateString(),
      allRows
    );
    showFeedback(
      'success',
      `Đã xuất tệp Excel: ${fileName}`,
      `Gồm ${allRows.length} học sinh của ${activeClass?.name ?? selectedClassId}.`
    );
  }, [activeClass?.name, allRows, selectedClassId, selectedDate, showFeedback]);

  const handleExportCsv = useCallback(() => {
    const fileName = exportAttendanceToCsv(
      selectedClassId,
      selectedDate || getTodayDateString(),
      allRows
    );
    showFeedback(
      'success',
      `Đã xuất tệp CSV (UTF-8 BOM): ${fileName}`,
      'Mở trực tiếp bằng Microsoft Excel không bị lỗi font tiếng Việt.'
    );
  }, [allRows, selectedClassId, selectedDate, showFeedback]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-5 sm:space-y-5 sm:px-6 lg:px-8">
        {/* Control Bar: Class, Date, Import/Export, Reset */}
        <ControlBar
          classes={classes}
          selectedClassId={selectedClassId}
          selectedDate={selectedDate}
          onSelectClass={(clsId) => {
            setSelectedClassId(clsId);
            setFilterStatus('ALL');
            setSearchQuery('');
          }}
          onSelectDate={(date) => setSelectedDate(date)}
          onOpenImport={() => setIsImportModalOpen(true)}
          onRequestReset={() => setConfirmAction('RESET_MOCK')}
          onExportExcel={handleExportExcel}
          onExportCsv={handleExportCsv}
        />

        {/* Real-time 4 Stats Cards */}
        <StatsCards
          stats={stats}
          activeFilter={filterStatus}
          onSelectFilter={setFilterStatus}
        />

        {/* QR / Barcode Scanner + Bulk Return Action */}
        <ScannerBar
          inputRef={scannerInputRef}
          query={searchQuery}
          scanMode={scanMode}
          soundEnabled={soundEnabled}
          inLockerCount={stats.inLocker}
          onQueryChange={setSearchQuery}
          onSubmitScan={handleScanSubmit}
          onChangeScanMode={setScanMode}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onReturnAllPhones={() => setConfirmAction('RETURN_ALL')}
        />

        {/* Live Feedback Banner */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : feedback.type === 'warning'
                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                    : 'border-sky-200 bg-sky-50 text-sky-900'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : feedback.type === 'error' || feedback.type === 'warning' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C81]" />
              )}
              <div>
                <p className="font-bold leading-snug">{feedback.title}</p>
                {feedback.detail && (
                  <p className="mt-0.5 text-xs opacity-85">{feedback.detail}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Đóng thông báo"
              className="rounded-md p-1 opacity-60 transition hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Main Workspace Card: Tabs + Grid/Table View */}
        <section
          aria-label="Khu vực điểm danh và sơ đồ tủ điện thoại"
          className="card-surface rounded-2xl p-4 sm:p-5"
        >
          {/* Tab Bar */}
          <div className="mb-4 flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Chế độ xem điểm danh"
              className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
            >
              <button
                id="tab-grid-view"
                role="tab"
                type="button"
                aria-selected={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  viewMode === 'grid'
                    ? 'bg-[#0F4C81] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                <span>Sơ đồ tủ điện thoại (50 ô)</span>
              </button>

              <button
                id="tab-table-view"
                role="tab"
                type="button"
                aria-selected={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  viewMode === 'table'
                    ? 'bg-[#0F4C81] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Table2 className="h-4 w-4" aria-hidden="true" />
                <span>Bảng chi tiết ({filteredRows.length})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                {activeClass?.name ?? selectedClassId}
              </span>
              <span>·</span>
              <span>
                Ngày:{' '}
                <strong className="font-mono text-slate-700">
                  {selectedDate || '—'}
                </strong>
              </span>
              {(filterStatus !== 'ALL' || searchQuery.trim()) && (
                <>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFilterStatus('ALL');
                      setSearchQuery('');
                    }}
                    className="font-semibold text-[#0F4C81] hover:underline"
                  >
                    Xóa bộ lọc ({filteredRows.length}/{allRows.length})
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Content Area */}
          {!isHydrated ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10">
              {Array.from({ length: 20 }).map((_, index) => (
                <div
                  key={index}
                  className="h-24 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : viewMode === 'grid' ? (
            <LockerGrid
              rows={filteredRows}
              totalClassStudents={allRows.length}
              filterStatus={filterStatus}
              searchQuery={searchQuery}
              highlightedLocker={highlightedLocker}
              onCycleLockerStatus={handleCycleLockerStatus}
              onSelectFilter={setFilterStatus}
            />
          ) : (
            <AttendanceTable
              rows={filteredRows}
              onSetStatus={handleSetStatus}
              onUpdateNote={handleUpdateNote}
            />
          )}
        </section>
      </main>

      <Footer />

      {/* Confirmation Modals */}
      <ConfirmModal
        open={confirmAction === 'RETURN_ALL'}
        title="Trả tất cả điện thoại cuối giờ?"
        description={`Hệ thống sẽ chuyển toàn bộ ${stats.inLocker} học sinh đang ở trạng thái "Đã gửi tủ" của ${activeClass?.name ?? selectedClassId} sang "Đã nhận lại" và ghi nhận giờ trả hiện tại đồng loạt.`}
        confirmLabel={`Xác nhận trả (${stats.inLocker} máy)`}
        tone="primary"
        onConfirm={handleConfirmReturnAll}
        onCancel={() => setConfirmAction(null)}
      />

      <ConfirmModal
        open={confirmAction === 'RESET_MOCK'}
        title="Khôi phục toàn bộ dữ liệu mẫu?"
        description="Thao tác này sẽ đặt lại danh sách 6 lớp (10A5 – 50 học sinh, 10A3, 11A4, 12A2, 12T2, 12T3) và dữ liệu điểm danh mẫu ngày hôm nay về trạng thái ban đầu."
        confirmLabel="Khôi phục dữ liệu mẫu"
        tone="danger"
        onConfirm={handleConfirmResetMock}
        onCancel={() => setConfirmAction(null)}
      />

      {/* CSV / Excel Import Modal */}
      <ImportModal
        open={isImportModalOpen}
        classId={selectedClassId}
        classNameLabel={activeClass?.name ?? selectedClassId}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={handleImportStudents}
      />
    </div>
  );
}

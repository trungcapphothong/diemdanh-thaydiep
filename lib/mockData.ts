import type { AttendanceRecord, ClassInfo, PhoneStatus, Student } from '@/types';
import { getTodayDateString } from './status';

export const LOCKER_CAPACITY = 50;

export const DEFAULT_CLASSES: ClassInfo[] = [
  {
    id: '10A5',
    name: 'Lớp 10A5',
    grade: 10,
    homeroomTeacher: 'Thầy Trương Minh Điệp',
    lockerCapacity: LOCKER_CAPACITY,
  },
  {
    id: '10A3',
    name: 'Lớp 10A3',
    grade: 10,
    homeroomTeacher: 'Cô Nguyễn Thị Minh Thư',
    lockerCapacity: LOCKER_CAPACITY,
  },
  {
    id: '11A4',
    name: 'Lớp 11A4',
    grade: 11,
    homeroomTeacher: 'Thầy Lê Văn Hùng',
    lockerCapacity: LOCKER_CAPACITY,
  },
  {
    id: '12A2',
    name: 'Lớp 12A2',
    grade: 12,
    homeroomTeacher: 'Thầy Trương Minh Điệp',
    lockerCapacity: LOCKER_CAPACITY,
  },
  {
    id: '12T2',
    name: 'Lớp 12T2',
    grade: 12,
    homeroomTeacher: 'Cô Phạm Thị Thu Hà',
    lockerCapacity: LOCKER_CAPACITY,
  },
  {
    id: '12T3',
    name: 'Lớp 12T3',
    grade: 12,
    homeroomTeacher: 'Thầy Võ Hoàng Nam',
    lockerCapacity: LOCKER_CAPACITY,
  },
];

const NAMES_10A5: string[] = [
  'Nguyễn Bảo An',
  'Trần Ngọc Khánh An',
  'Lê Minh Anh',
  'Phạm Tuấn Anh',
  'Huỳnh Gia Bách',
  'Võ Ngọc Bảo',
  'Đặng Phương Chi',
  'Bùi Quang Duy',
  'Đỗ Khánh Duy',
  'Hồ Hải Đăng',
  'Ngô Minh Đức',
  'Dương Thảo Giang',
  'Lý Thị Thu Hà',
  'Vũ Gia Hân',
  'Phan Đức Hiếu',
  'Trương Quang Hoàng',
  'Nguyễn Quốc Huy',
  'Trần Nhật Huy',
  'Lê Minh Khang',
  'Phạm Gia Khiêm',
  'Huỳnh Tuấn Kiệt',
  'Võ Thị Ngọc Lan',
  'Đặng Hoàng Lâm',
  'Bùi Phương Linh',
  'Đỗ Bảo Long',
  'Hồ Thị Cẩm Ly',
  'Ngô Đức Minh',
  'Dương Trà My',
  'Lý Hoàng Nam',
  'Vũ Thị Thanh Ngân',
  'Phan Bảo Ngọc',
  'Trương Khôi Nguyên',
  'Nguyễn Yến Nhi',
  'Trần Gia Phát',
  'Lê Hoàng Phong',
  'Phạm Thiên Phú',
  'Huỳnh Hoàng Phúc',
  'Võ Minh Quân',
  'Đặng Diễm Quỳnh',
  'Bùi Hoàng Sang',
  'Đỗ Xuân Thành',
  'Hồ Phương Thảo',
  'Ngô Minh Thư',
  'Dương Quốc Thịnh',
  'Lý Bảo Trân',
  'Vũ Quang Trung',
  'Phan Anh Tuấn',
  'Trương Thanh Tùng',
  'Nguyễn Thảo Vy',
  'Trần Hoàng Yến',
];

const NAMES_12A2: string[] = [
  'Nguyễn Hoàng Minh Anh',
  'Trần Gia Bảo',
  'Lê Ngọc Bảo Châu',
  'Phạm Quốc Cường',
  'Huỳnh Tấn Dũng',
  'Võ Thị Mỹ Duyên',
  'Đặng Minh Đạt',
  'Bùi Thị Ngọc Hân',
  'Đỗ Quang Hiếu',
  'Hồ Thị Thanh Hoa',
  'Ngô Gia Huy',
  'Dương Khánh Hưng',
  'Lý Thiên Hương',
  'Vũ Anh Khoa',
  'Phan Trọng Khôi',
  'Trương Thị Lan Anh',
  'Nguyễn Hoàng Long',
  'Trần Thảo Linh',
  'Lê Đức Mạnh',
  'Phạm Nhật Minh',
  'Huỳnh Ngọc Bảo Ngân',
  'Võ Thành Nghĩa',
  'Đặng Thị Kim Ngọc',
  'Bùi Thảo Nguyên',
  'Đỗ Minh Nhật',
  'Hồ Ngọc Bảo Nhi',
  'Ngô Tấn Phát',
  'Dương Minh Phúc',
  'Lý Thị Mai Phương',
  'Vũ Hoàng Quân',
  'Phan Thị Như Quỳnh',
  'Trương Quốc Sĩ',
  'Nguyễn Thái Sơn',
  'Trần Minh Tài',
  'Lê Thanh Tâm',
  'Phạm Quốc Thắng',
  'Huỳnh Thị Thu Thảo',
  'Võ Chí Thiện',
  'Đặng Anh Thư',
  'Bùi Minh Tiến',
  'Đỗ Thị Cẩm Tiên',
  'Hồ Văn Toàn',
  'Ngô Bảo Trâm',
  'Dương Thị Huyền Trang',
  'Lý Quốc Trung',
  'Vũ Minh Tuấn',
];

const LAST_NAMES = [
  'Nguyễn',
  'Trần',
  'Lê',
  'Phạm',
  'Huỳnh',
  'Võ',
  'Đặng',
  'Bùi',
  'Đỗ',
  'Hồ',
  'Ngô',
  'Dương',
  'Lý',
  'Vũ',
  'Phan',
  'Trương',
];

const MIDDLE_AND_GIVEN_NAMES = [
  'Gia An',
  'Quốc Anh',
  'Ngọc Ánh',
  'Hoàng Bách',
  'Minh Châu',
  'Quốc Đạt',
  'Thị Mỹ Dung',
  'Khánh Duy',
  'Thanh Hà',
  'Ngọc Hân',
  'Gia Hào',
  'Minh Hiếu',
  'Quốc Huy',
  'Thảo Hương',
  'Minh Khang',
  'Anh Khoa',
  'Tuấn Kiệt',
  'Khánh Linh',
  'Hoàng Long',
  'Đức Mạnh',
  'Nhật Minh',
  'Hoàng Nam',
  'Thanh Ngân',
  'Bảo Ngọc',
  'Thảo Nguyên',
  'Yến Nhi',
  'Tấn Phát',
  'Quốc Phong',
  'Minh Phúc',
  'Mai Phương',
  'Anh Quân',
  'Như Quỳnh',
  'Thái Sơn',
  'Minh Tài',
  'Thanh Tâm',
  'Quốc Thắng',
  'Phương Thảo',
  'Chí Thiện',
  'Anh Thư',
  'Minh Tiến',
  'Cẩm Tiên',
  'Bảo Trâm',
  'Huyền Trang',
  'Quốc Trung',
  'Anh Tuấn',
  'Tường Vy',
  'Hải Yến',
];

function generateClassRoster(
  classId: string,
  count: number,
  seedOffset: number
): Student[] {
  const students: Student[] = [];
  for (let i = 0; i < count; i++) {
    const soTu = i + 1;
    const lastName = LAST_NAMES[(i * 3 + seedOffset) % LAST_NAMES.length];
    const rest =
      MIDDLE_AND_GIVEN_NAMES[
        (i + seedOffset * 5) % MIDDLE_AND_GIVEN_NAMES.length
      ];
    students.push({
      maHS: `${classId}-${String(soTu).padStart(3, '0')}`,
      hoTen: `${lastName} ${rest}`,
      soTu,
      classId,
    });
  }
  return students;
}

function buildFromNames(classId: string, names: string[]): Student[] {
  return names.map((hoTen, index) => {
    const soTu = index + 1;
    return {
      maHS: `${classId}-${String(soTu).padStart(3, '0')}`,
      hoTen,
      soTu,
      classId,
    };
  });
}

export function createSeedStudentsByClass(): Record<string, Student[]> {
  return {
    '10A5': buildFromNames('10A5', NAMES_10A5), // Đúng 50 học sinh (01 -> 50)
    '10A3': generateClassRoster('10A3', 44, 1),
    '11A4': generateClassRoster('11A4', 45, 2),
    '12A2': buildFromNames('12A2', NAMES_12A2), // 46 học sinh
    '12T2': generateClassRoster('12T2', 42, 4),
    '12T3': generateClassRoster('12T3', 40, 5),
  };
}

export function createEmptyAttendanceRecord(
  student: Student,
  date: string
): AttendanceRecord {
  return {
    maHS: student.maHS,
    classId: student.classId,
    date,
    status: 'CHUA_GUI',
    checkinTime: null,
    returnTime: null,
    note: '',
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Tạo dữ liệu điểm danh mẫu trực quan cho ngày hôm nay ở lớp 10A5 và 12A2
 * để giáo viên thấy ngay giao diện thực tế cả 4 trạng thái điện thoại.
 */
export function createSeedAttendanceForToday(
  studentsByClass: Record<string, Student[]>,
  today: string = getTodayDateString()
): Record<string, Record<string, AttendanceRecord>> {
  const result: Record<string, Record<string, AttendanceRecord>> = {};
  const nowIso = new Date().toISOString();

  const seedClass = (
    classId: string,
    config: {
      inLockerCount: number;
      returnedSlots: number[];
      noPhoneSlots: number[];
      absentSlots: number[];
    }
  ) => {
    const students = studentsByClass[classId] ?? [];
    const key = `${classId}__${today}`;
    const map: Record<string, AttendanceRecord> = {};

    students.forEach((st) => {
      let status: PhoneStatus = 'DA_GUI';
      let checkinTime: string | null = null;
      let returnTime: string | null = null;
      let note = '';

      if (config.absentSlots.includes(st.soTu)) {
        status = 'CHUA_GUI';
        note = st.soTu % 2 === 0 ? 'Vắng có phép' : 'Chưa nộp điện thoại';
      } else if (config.noPhoneSlots.includes(st.soTu)) {
        status = 'KHONG_MANG';
        checkinTime = `07:0${(st.soTu % 8) + 1}:${String((st.soTu * 7) % 60).padStart(2, '0')}`;
        note = 'Không mang ĐT';
      } else if (config.returnedSlots.includes(st.soTu)) {
        status = 'DA_TRA';
        checkinTime = `07:0${(st.soTu % 7) + 1}:${String((st.soTu * 11) % 60).padStart(2, '0')}`;
        returnTime = `11:1${st.soTu % 5}:${String((st.soTu * 13) % 60).padStart(2, '0')}`;
        note = 'Đã nhận lại cuối buổi';
      } else if (st.soTu <= config.inLockerCount) {
        status = 'DA_GUI';
        const minute = String(Math.min(18, Math.floor(st.soTu / 3) + 1)).padStart(2, '0');
        const second = String((st.soTu * 17) % 60).padStart(2, '0');
        checkinTime = `07:${minute}:${second}`;
      } else {
        status = 'CHUA_GUI';
      }

      map[st.maHS] = {
        maHS: st.maHS,
        classId,
        date: today,
        status,
        checkinTime,
        returnTime,
        note,
        updatedAt: nowIso,
      };
    });

    result[key] = map;
  };

  seedClass('10A5', {
    inLockerCount: 44,
    returnedSlots: [4, 15, 29],
    noPhoneSlots: [9, 24, 37],
    absentSlots: [18, 45, 46, 47, 48, 49, 50],
  });

  seedClass('12A2', {
    inLockerCount: 38,
    returnedSlots: [2, 11],
    noPhoneSlots: [7, 22],
    absentSlots: [19, 39, 40, 41, 42, 43, 44, 45, 46],
  });

  return result;
}

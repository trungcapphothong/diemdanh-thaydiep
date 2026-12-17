import type { PhoneStatus } from '@/types';

export interface StatusMeta {
  key: PhoneStatus;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  cellClass: string;
  cellActiveRing: string;
  dotClass: string;
  buttonActiveClass: string;
}

export const STATUS_CYCLE_ORDER: PhoneStatus[] = [
  'CHUA_GUI',
  'DA_GUI',
  'DA_TRA',
  'KHONG_MANG',
];

export const STATUS_META: Record<PhoneStatus, StatusMeta> = {
  DA_GUI: {
    key: 'DA_GUI',
    label: 'Đã gửi tủ',
    shortLabel: 'Đã gửi',
    description: 'Học sinh đã điểm danh và cất điện thoại vào đúng ô tủ',
    badgeClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200',
    cellClass:
      'bg-emerald-50/90 hover:bg-emerald-100/90 border-emerald-300 text-emerald-950',
    cellActiveRing: 'ring-2 ring-emerald-500 ring-offset-2',
    dotClass: 'bg-emerald-500',
    buttonActiveClass:
      'bg-emerald-600 text-white border-emerald-600 shadow-xs',
  },
  DA_TRA: {
    key: 'DA_TRA',
    label: 'Đã nhận lại',
    shortLabel: 'Đã trả',
    description: 'Học sinh đã nhận lại điện thoại cuối buổi học',
    badgeClass:
      'bg-blue-50 text-blue-800 border-blue-200',
    cellClass:
      'bg-blue-50/90 hover:bg-blue-100/90 border-blue-300 text-blue-950',
    cellActiveRing: 'ring-2 ring-blue-500 ring-offset-2',
    dotClass: 'bg-blue-500',
    buttonActiveClass:
      'bg-blue-600 text-white border-blue-600 shadow-xs',
  },
  KHONG_MANG: {
    key: 'KHONG_MANG',
    label: 'Không mang ĐT',
    shortLabel: 'Không ĐT',
    description: 'Học sinh có mặt nhưng không mang điện thoại đến lớp',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-300',
    cellClass:
      'bg-slate-100 hover:bg-slate-200/80 border-slate-300 text-slate-800',
    cellActiveRing: 'ring-2 ring-slate-500 ring-offset-2',
    dotClass: 'bg-slate-500',
    buttonActiveClass:
      'bg-slate-600 text-white border-slate-600 shadow-xs',
  },
  CHUA_GUI: {
    key: 'CHUA_GUI',
    label: 'Chưa gửi / Vắng',
    shortLabel: 'Chưa gửi',
    description: 'Chưa gửi điện thoại, quên cất tủ hoặc vắng mặt',
    badgeClass:
      'bg-red-50 text-red-700 border-red-200',
    cellClass:
      'bg-red-50/85 hover:bg-red-100/90 border-red-300 text-red-950',
    cellActiveRing: 'ring-2 ring-red-500 ring-offset-2',
    dotClass: 'bg-red-500',
    buttonActiveClass:
      'bg-red-600 text-white border-red-600 shadow-xs',
  },
};

export function getNextPhoneStatus(current: PhoneStatus): PhoneStatus {
  const index = STATUS_CYCLE_ORDER.indexOf(current);
  if (index === -1) return 'DA_GUI';
  return STATUS_CYCLE_ORDER[(index + 1) % STATUS_CYCLE_ORDER.length];
}

export function formatLockerNumber(soTu: number): string {
  return String(soTu).padStart(2, '0');
}

export function getCurrentTimeString(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function getTodayDateString(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Rút gọn họ tên tiếng Việt để hiển thị gọn trên ô tủ 50 ô
 * Ví dụ: "Nguyễn Hoàng Minh Anh" -> "Minh Anh"
 */
export function getShortVietnameseName(hoTen: string): string {
  const parts = hoTen.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 2) return parts.join(' ');
  return parts.slice(-2).join(' ');
}

/**
 * Chuẩn hóa chuỗi bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu
 */
export function normalizeVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

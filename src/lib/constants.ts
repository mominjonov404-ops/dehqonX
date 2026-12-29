export const ORDER_STATUS_LABEL: Record<string, string> = {
  NEW: "Yangi",
  PENDING: "Kutilmoqda",
  CONFIRMED: "Tasdiqlangan",
  REJECTED: "Rad etilgan",
  IN_PROGRESS: "Jarayonda",
  COMPLETED: "Bajarilgan",
  CANCELLED: "Bekor qilingan",
};

/** Qaysi statusdan qaysi statusga o'tish mumkin. Server ham shu qoidani tekshiradi. */
export const ORDER_NEXT: Record<string, string[]> = {
  NEW: ["CONFIRMED", "REJECTED", "CANCELLED"],
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED"],
  REJECTED: [],
  COMPLETED: [],
  CANCELLED: [],
};

export const ORDER_ACTION_LABEL: Record<string, string> = {
  CONFIRMED: "Tasdiqlash",
  REJECTED: "Rad etish",
  IN_PROGRESS: "Boshlash",
  COMPLETED: "Yakunlash",
  CANCELLED: "Bekor qilish",
};

export const PRICE_UNITS = [
  { value: "gektar", label: "gektar" },
  { value: "soat", label: "soat" },
  { value: "tonna", label: "tonna" },
  { value: "kg", label: "kg" },
  { value: "reys", label: "reys" },
];

export const ROLE_OPTIONS = [
  { value: "FARMER", label: "Fermer / Dehqon" },
  { value: "PROVIDER", label: "Xizmat ko'rsatuvchi" },
];

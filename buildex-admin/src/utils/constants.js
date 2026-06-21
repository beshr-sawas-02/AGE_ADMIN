export const VISIT_STATUS = {
  INTERESTED: 'interested',
  FOLLOW_UP: 'follow_up',
  NOT_INTERESTED: 'not_interested',
  CONFIRMED: 'confirmed',
};

export const VISIT_STATUS_LABELS = {
  interested: 'مهتم',
  follow_up: 'متابعة لاحقاً',
  not_interested: 'غير مهتم',
  confirmed: 'مثبتة ✅',
};

export const VISIT_STATUS_COLORS = {
  interested: 'bg-green-100 text-green-700 border-green-200',
  follow_up: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  not_interested: 'bg-red-100 text-red-700 border-red-200',
  confirmed: 'bg-purple-100 text-purple-700 border-purple-200',
};

export const VISIT_STATUS_OPTIONS = [
  { value: '', label: 'الكل' },
  { value: 'interested', label: 'مهتم' },
  { value: 'follow_up', label: 'متابعة لاحقاً' },
  { value: 'not_interested', label: 'غير مهتم' },
  { value: 'confirmed', label: 'مثبتة ✅' },
];

export const USER_ROLES = {
  AGENT: 'agent',
  ADMIN: 'admin',
};

export const PERIOD_OPTIONS = [
  { value: 'all', label: 'الكل' },
  { value: 'today', label: 'اليوم' },
  { value: 'week', label: 'هذا الأسبوع' },
];

export const CURRENCY = {
  USD: 'USD',
  SYP: 'SYP',
};

export const CURRENCY_LABELS = {
  USD: 'دولار أمريكي ($)',
  SYP: 'ليرة سورية (ل.س)',
};

export const CURRENCY_SYMBOLS = {
  USD: '$',
  SYP: 'ل.س',
};
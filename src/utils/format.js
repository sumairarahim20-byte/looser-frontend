export const PAKISTAN_CITIES = ['Karachi', 'Lahore', 'Islamabad'];

export const PAKISTAN_AREAS = [
  'DHA Phase 6',
  'Gulshan-e-Iqbal',
  'Clifton Block 5',
  'PECHS',
  'Gulberg III',
  'Model Town',
  'DHA Phase 5 Lahore',
  'F-7 Markaz',
  'G-11 Markaz',
];

export const TIME_SLOTS = [
  '09:00 - 11:00',
  '11:30 - 13:30',
  '14:30 - 16:30',
  '17:00 - 19:00',
];

export const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SERVICE_CATEGORIES = [
  'All',
  'Home Services',
  'Health & Wellness',
  'Bills & Errands',
  'Tutoring',
];

export function formatPKR(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-PK', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name) {
  if (!name) return 'SU';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

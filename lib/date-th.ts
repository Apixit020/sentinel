const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export function formatThaiDateTime(date: Date = new Date()): {
  dateLabel: string;
  timeLabel: string;
  isoDateKey: string;
  codeSuffix: string;
} {
  // Format in Asia/Bangkok timezone
  const bangkok = new Date(
    date.toLocaleString('en-US', { timeZone: 'Asia/Bangkok' })
  );
  const day = String(bangkok.getDate()).padStart(2, '0');
  const monthIdx = bangkok.getMonth();
  const monthShort = THAI_MONTHS_SHORT[monthIdx] || 'ม.ค.';
  const beYear = bangkok.getFullYear() + 543;
  const hh = String(bangkok.getHours()).padStart(2, '0');
  const mm = String(bangkok.getMinutes()).padStart(2, '0');

  const monthNum = String(monthIdx + 1).padStart(2, '0');
  const ceYear = bangkok.getFullYear();

  return {
    dateLabel: `${day} ${monthShort} ${beYear}`,
    timeLabel: `${hh}:${mm} น.`,
    isoDateKey: `${ceYear}-${monthNum}-${day}`,
    codeSuffix: `${beYear}-${monthNum}${day}`,
  };
}

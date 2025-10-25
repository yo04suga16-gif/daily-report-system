/**
 * 時刻文字列(HH:MM)を時間数(小数)に変換
 * 例: "09:30" → 9.5
 */
export function timeToHours(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours + minutes / 60;
}

/**
 * 開始時刻と終了時刻から対応時間を計算
 * 例: "09:00", "12:30" → 3.5時間
 */
export function calculateDuration(startTime: string, endTime: string): number {
  const startHours = timeToHours(startTime);
  const endHours = timeToHours(endTime);
  
  // 終了時刻が開始時刻より前の場合はエラー
  if (endHours <= startHours) {
    throw new Error('終了時刻は開始時刻より後である必要があります');
  }
  
  return endHours - startHours;
}

/**
 * 時間数(小数)を時刻文字列(HH:MM)に変換
 * 例: 3.5 → "03:30"
 */
export function hoursToTime(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}


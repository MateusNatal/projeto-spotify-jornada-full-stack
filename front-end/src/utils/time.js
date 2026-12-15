/** 125 -> "2:05" */
export function formatTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const whole = Math.floor(totalSeconds);
  const minutes = Math.floor(whole / 60);
  const seconds = String(whole % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

/** "2:05" -> 125 */
export function parseDuration(text) {
  const [minutes, seconds] = String(text).split(":").map(Number);
  if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) return 0;
  return minutes * 60 + seconds;
}

/** Soma as durações de uma lista: "1 h 5 min" ou "34 min". */
export function totalDuration(songs) {
  const total = songs.reduce((sum, song) => sum + parseDuration(song.duration), 0);
  const hours = Math.floor(total / 3600);
  const minutes = Math.round((total % 3600) / 60);
  return hours ? `${hours} h ${minutes} min` : `${minutes} min`;
}

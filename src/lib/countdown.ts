import type { Remaining } from './types';

/** Segundos finales que se cuentan en voz alta. */
export const FINAL_SECONDS = 10;
/** Tiempo que dura el festejo tras la medianoche (ms). */
const CELEBRATION_MS = 10 * 60 * 1000;

/**
 * Medianoche de Año Nuevo que toca mostrar, en hora local. Durante el festejo sigue siendo la
 * que acaba de pasar, así recargar la página a las 00:01 no salta al año siguiente.
 */
export function getNewYear(now: number): number {
  const year = new Date(now).getFullYear();
  const thisYear = new Date(year, 0, 1).getTime();
  return now - thisYear < CELEBRATION_MS ? thisYear : new Date(year + 1, 0, 1).getTime();
}

export function getRemaining(target: number, now: number): Remaining {
  const totalSeconds = Math.max(0, Math.ceil((target - now) / 1000));
  return {
    totalSeconds,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds / 3600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
  };
}

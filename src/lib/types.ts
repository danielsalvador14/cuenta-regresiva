/** Lo que falta hasta el objetivo, ya separado en unidades. */
export interface Remaining {
  /** Segundos que faltan, redondeados hacia arriba; 0 cuando ya llegó. */
  totalSeconds: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

declare module 'poly-decomp' {
  export function quickDecomp(
    polygon: Array<{ x: number; y: number }>,
    result?: Array<Array<{ x: number; y: number }>>,
    reflexVertices?: Array<{ x: number; y: number }>,
    steinerPoints?: Array<{ x: number; y: number }>,
    delta?: number,
    maxlevel?: number,
    level?: number
  ): Array<Array<{ x: number; y: number }>>;

  export function isSimple(polygon: Array<{ x: number; y: number }>): boolean;
  export function removeCollinearPoints(
    polygon: Array<{ x: number; y: number }>,
    precision?: number
  ): Array<{ x: number; y: number }>;
  export function makeCCW(polygon: Array<{ x: number; y: number }>): void;
}

/**
 * Decomp.ts - Polygon decomposition and geometry utilities
 * Adapted from https://github.com/schteppe/decomp.js
 */

export interface Point {
  x: number;
  y: number;
}

/**
 * Check if a point is left of a line
 */
export function isLeft(p0: Point, p1: Point, p2: Point): number {
  return (p1.x - p0.x) * (p2.y - p0.y) - (p2.x - p0.x) * (p1.y - p0.y);
}

/**
 * Get the signed area of a polygon
 */
export function getSignedArea(vertices: Point[]): number {
  let area = 0;
  for (let i = 0; i < vertices.length; i++) {
    const v1 = vertices[i];
    const v2 = vertices[(i + 1) % vertices.length];
    area += v1.x * v2.y - v2.x * v1.y;
  }
  return area / 2;
}

/**
 * Make polygon counter-clockwise
 */
export function makeCCW(vertices: Point[]): void {
  if (getSignedArea(vertices) < 0) {
    vertices.reverse();
  }
}

/**
 * Check if a point is inside a polygon
 */
export function isInsidePolygon(point: Point, polygon: Point[]): boolean {
  let inside = false;
  let p1 = polygon[polygon.length - 1];

  for (let p2 of polygon) {
    if (point.y > Math.min(p1.y, p2.y)) {
      if (point.y <= Math.max(p1.y, p2.y)) {
        if (point.x <= Math.max(p1.x, p2.x)) {
          if (p1.y !== p2.y) {
            const xinters =
              ((point.y - p1.y) * (p2.x - p1.x)) / (p2.y - p1.y) + p1.x;
            if (p1.x === p2.x || point.x <= xinters) {
              inside = !inside;
            }
          }
        }
      }
    }
    p1 = p2;
  }
  return inside;
}

/**
 * Line-line intersection detection
 */
export function lineIntersection(
  p1: Point,
  p2: Point,
  p3: Point,
  p4: Point
): { point: Point; t: number } | null {
  const x1 = p1.x,
    y1 = p1.y,
    x2 = p2.x,
    y2 = p2.y,
    x3 = p3.x,
    y3 = p3.y,
    x4 = p4.x,
    y4 = p4.y;

  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);

  if (Math.abs(denom) < 1e-10) {
    return null; // Lines are parallel
  }

  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
  const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return {
      point: {
        x: x1 + t * (x2 - x1),
        y: y1 + t * (y2 - y1),
      },
      t,
    };
  }

  return null;
}

/**
 * Find all intersection points between a line segment and a polygon
 */
export function findLinePolygonIntersections(
  lineStart: Point,
  lineEnd: Point,
  polygon: Point[]
): Point[] {
  const intersections: Point[] = [];

  for (let i = 0; i < polygon.length; i++) {
    const p1 = polygon[i];
    const p2 = polygon[(i + 1) % polygon.length];

    const intersection = lineIntersection(lineStart, lineEnd, p1, p2);
    if (intersection) {
      // Avoid duplicates
      const isDuplicate = intersections.some(
        (pt) =>
          Math.abs(pt.x - intersection.point.x) < 1e-6 &&
          Math.abs(pt.y - intersection.point.y) < 1e-6
      );
      if (!isDuplicate) {
        intersections.push(intersection.point);
      }
    }
  }

  return intersections;
}

/**
 * Slice a polygon along a line
 */
export function slicePolygon(
  polygon: Point[],
  lineStart: Point,
  lineEnd: Point
): Point[][] {
  const intersections = findLinePolygonIntersections(
    lineStart,
    lineEnd,
    polygon
  );

  if (intersections.length < 2) {
    return [polygon]; // No cutting
  }

  // Sort intersections along the line
  intersections.sort((a, b) => {
    const distA =
      (a.x - lineStart.x) ** 2 + (a.y - lineStart.y) ** 2;
    const distB =
      (b.x - lineStart.x) ** 2 + (b.y - lineStart.y) ** 2;
    return distA - distB;
  });

  const slice1: Point[] = [];
  const slice2: Point[] = [];
  const [p1, p2] = intersections;

  // Add intersections to both slices
  slice1.push(p1);
  slice1.push(p2);
  slice2.push(p1);
  slice2.push(p2);

  // Distribute polygon vertices
  for (let i = 0; i < polygon.length; i++) {
    const current = polygon[i];
    const next = polygon[(i + 1) % polygon.length];

    const currentSide = isLeft(p1, p2, current);
    const nextSide = isLeft(p1, p2, next);

    // Add to appropriate slice
    if (currentSide >= 0) {
      slice1.push(current);
    } else {
      slice2.push(current);
    }

    // If crossing the line, we already added intersections
    if (
      (currentSide >= 0 && nextSide < 0) ||
      (currentSide < 0 && nextSide >= 0)
    ) {
      // Crossing point will be handled by intersection points
    }
  }

  // Clean up slices
  const result: Point[][] = [];

  if (slice1.length >= 3) {
    makeCCW(slice1);
    result.push(slice1);
  }

  if (slice2.length >= 3) {
    makeCCW(slice2);
    result.push(slice2);
  }

  return result.length > 0 ? result : [polygon];
}

/**
 * Get vertices of a polygon
 */
export function getPolygonVertices(polygon: Point[]): Point[] {
  return polygon.map((p) => ({ x: p.x, y: p.y }));
}

/**
 * Convert a Matter.js body to polygon vertices
 */
export function bodyToPolygon(body: any): Point[] {
  if (body.circleRadius) {
    // Approximate circle with polygon
    const segments = 16;
    const vertices: Point[] = [];
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      vertices.push({
        x: body.position.x + Math.cos(angle) * body.circleRadius,
        y: body.position.y + Math.sin(angle) * body.circleRadius,
      });
    }
    return vertices;
  } else if (body.vertices) {
    // Return polygon vertices
    return body.vertices.map((v: any) => ({ x: v.x, y: v.y }));
  }
  return [];
}

/**
 * Create a Matter.js body from vertices
 */
export function vertsToBody(
  vertices: Point[],
  options?: any
): any {
  // This will be called from Matter.js context
  // Returns vertices suitable for Bodies.fromVertices
  return vertices;
}

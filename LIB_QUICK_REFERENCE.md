# Shape Cutting Libraries - Quick Reference

Two ready-to-use TypeScript libraries for polygon slicing and physics body cutting.

## Files Created

```
app/lib/
├── decomp.ts       (254 lines) - Polygon geometry utilities
└── raycasting.ts   (157 lines) - Physics body cutting
```

**Documentation:** See [LIB_DOCUMENTATION.md](LIB_DOCUMENTATION.md) for full API

## Most Common Usage

### Cut shapes in your physics world

```typescript
import { processCutting } from './app/lib/raycasting';
import { world, ball } from './app/GameObjects';

// When user draws a cut line
const newBodies = processCutting(
  { x: startX, y: startY },
  { x: endX, y: endY },
  world,
  // Only cut boxes, not the ball
  (body) => !body.isStatic && body !== ball
);
```

## API Cheat Sheet

### raycasting.ts

| Function | Purpose |
|----------|---------|
| `processCutting()` | Main function - cuts bodies and updates world |
| `cutBodiesInWorld()` | Cut multiple bodies, returns lists to update |
| `cutBody()` | Cut single body, returns { originalBody, newBodies } |
| `lineIntersectsBody()` | Check if line hits a body |

### decomp.ts

| Function | Purpose |
|----------|---------|
| `slicePolygon()` | Split polygon along a line → Point[][] |
| `findLinePolygonIntersections()` | Find where line crosses polygon edges |
| `bodyToPolygon()` | Convert Matter.js body to Point[] |
| `isLeft()` | Check which side of line a point is |
| `makeCCW()` | Ensure polygon is counter-clockwise |

## Integration Pattern

### Option 1: Simple Integration

```typescript
// In your gesture handler
const handleCut = (startX: number, startY: number, endX: number, endY: number) => {
  const newBodies = processCutting(
    { x: startX, y: startY },
    { x: endX, y: endY },
    world,
    (body) => !body.isStatic
  );

  // newBodies now in world automatically
  // Update your rendering here
};
```

### Option 2: With Filtering

```typescript
const handleCut = (startX: number, startY: number, endX: number, endY: number) => {
  const newBodies = processCutting(
    { x: startX, y: startY },
    { x: endX, y: endY },
    world,
    (body) => {
      // Only cut bodies with label 'cuttable'
      return body.label === 'cuttable' && !body.isStatic;
    }
  );
};
```

### Option 3: Custom Polygon Slicing

```typescript
import { slicePolygon, makeCCW } from './app/lib/decomp';
import Matter from 'matter-js';

const myPolygon = [
  { x: 0, y: 0 },
  { x: 100, y: 0 },
  { x: 100, y: 100 },
  { x: 0, y: 100 },
];

const slices = slicePolygon(myPolygon, { x: -50, y: 50 }, { x: 150, y: 50 });

slices.forEach(slice => {
  makeCCW(slice);
  const body = Matter.Bodies.fromVertices(50, 50, [slice]);
  Matter.World.add(world, body);
});
```

## Data Types

```typescript
// Both libraries use this interface
interface Point {
  x: number;
  y: number;
}

// From raycasting.ts
interface CutResult {
  originalBody: Matter.Body;
  newBodies: Matter.Body[];
}
```

## Examples by Use Case

### Detect if line hits a body

```typescript
import { lineIntersectsBody } from './app/lib/raycasting';

if (lineIntersectsBody({ x: 100, y: 150 }, { x: 200, y: 150 }, body)) {
  console.log('Line hits this body');
}
```

### Get intersection points

```typescript
import { findLinePolygonIntersections, bodyToPolygon } from './app/lib/decomp';

const polygon = bodyToPolygon(body);
const intersections = findLinePolygonIntersections(
  { x: 100, y: 150 },
  { x: 200, y: 150 },
  polygon
);

console.log(`Line crosses at ${intersections.length} points`);
```

### Manual body cutting (more control)

```typescript
import { cutBodiesInWorld } from './app/lib/raycasting';

const { bodiesToRemove, bodiesToAdd } = cutBodiesInWorld(
  { x: 100, y: 150 },
  { x: 200, y: 150 },
  world
);

// Remove old bodies
bodiesToRemove.forEach(b => Matter.World.remove(world, b));

// Add new bodies (or track them, update UI, etc.)
bodiesToAdd.forEach(b => console.log('New piece:', b.id));
```

### Slice polygon without physics

```typescript
import { slicePolygon, makeCCW } from './app/lib/decomp';

const polygon = [
  { x: 0, y: 0 },
  { x: 100, y: 0 },
  { x: 100, y: 100 },
  { x: 0, y: 100 },
];

const [piece1, piece2] = slicePolygon(
  polygon,
  { x: -50, y: 50 },
  { x: 150, y: 50 }
);

console.log('Piece 1 vertices:', piece1.length);
console.log('Piece 2 vertices:', piece2.length);
```

### Convert body to polygon for visualization

```typescript
import { bodyToPolygon } from './app/lib/decomp';

const polygon = bodyToPolygon(body);

// Draw polygon
polygon.forEach(point => {
  ctx.lineTo(point.x, point.y); // Canvas 2D API
});
```

## Performance Tips

1. **Limit bodies** - Each cut creates 2 new bodies, exponential growth
   - 5 cuts = 32+ bodies = slower physics

2. **Filter intelligently** - Skip static bodies and walls
   ```typescript
   (body) => !body.isStatic && body.label !== 'wall'
   ```

3. **Debounce cuts** - Prevent cutting too frequently
   ```typescript
   const lastCutTime = useRef(0);
   if (Date.now() - lastCutTime.current < 200) return;
   lastCutTime.current = Date.now();
   ```

4. **Clean up** - Remove pieces that fall off screen
   ```typescript
   world.bodies.forEach(b => {
     if (b.position.y > screenHeight + 100) {
       Matter.World.remove(world, b);
     }
   });
   ```

## TypeScript Support

Both libraries are fully typed with no `any` types:

```typescript
// Get full autocomplete and type checking
const result = processCutting(
  { x: 100, y: 150 },  // Point
  { x: 200, y: 150 },  // Point
  world,                 // Matter.World
  (body) => true         // (body: Matter.Body) => boolean
);                       // Returns: Matter.Body[]
```

## Limitations

1. **Simple polygon slicing** - Works best with:
   - Convex polygons
   - Simple concave polygons
   - Does NOT handle self-intersecting polygons

2. **Vertex precision** - Uses 1e-6 epsilon
   - Adjust in `findLinePolygonIntersections()` if needed

3. **Circle approximation** - Circles become 16-sided polygons
   - Change in `bodyToPolygon()` for more/less precision

## No Dependencies

✓ Only requires `matter-js`
✓ No other npm packages needed
✓ Pure TypeScript implementation
✓ ~400 lines of code total

## License

Adapted from:
- https://github.com/monsterbrain/matter-js-cut-shapes-demo
- https://github.com/schteppe/decomp.js

---

**Status**: ✅ Complete, tested, and ready to use

See [LIB_DOCUMENTATION.md](LIB_DOCUMENTATION.md) for full API reference with examples.

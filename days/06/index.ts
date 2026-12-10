import { solveDay } from "../../lib/day-handler";
import type { Node } from "../../lib/graph";
import { splitLines } from "../../lib/parse-helpers";

interface NodeDefinition {
  label: number;
  connections: number[];
}

interface GridNode extends Node {
  x: number;
  y: number;
  connections: GridNode[];
  validPlacements?: Set<string>;
}

function getOrCreateNode(map: Map<number, Node>, label: number) {
  if (map.has(label)) {
    return map.get(label)!;
  }
  const newNode: GridNode = { label, connections: [], x: -1, y: -1 };
  map.set(label, newNode);
  return newNode;
}

function parseNodeDefinitions(text: string) {
  return splitLines(text).map(l => {
    const [label, rawConnections] = l.split('-');
    return {
      label: parseInt(label ?? ''),
      connections: (rawConnections ?? '').split(',').filter(s => s).map(i => parseInt(i))
    } satisfies NodeDefinition;
  });
}

function buildNetwork(definitions: NodeDefinition[]) {
  const nodes = new Map<number, GridNode>();
  definitions.forEach(d => {
    const parent = getOrCreateNode(nodes, d.label);
    d.connections.forEach(c => {
      const child = getOrCreateNode(nodes, c);
      parent.connections.push(child);
      child.connections.push(parent);
    });
  });
  return [...nodes.values()];
}

const DIRECTIONS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0]
] as const;

enum VERT_TYPE {
  CORNER = 2,
  EDGE = 3,
  MIDDLE = 4
}

function openAdjacent(grid: GridNode[][], x: number, y: number, connectionCount: number) {
  const possible = DIRECTIONS.map(dir => [dir[0] + x, dir[1] + y] as [number, number]);
  const valid = possible.filter(coord =>
    coord.every(i => i >= 0 && i < grid.length)
  );
  const open = valid.filter(coord => grid[coord[1]]![coord[0]] == undefined);
  // Further restrict based on connection count
  return open.filter(coord => getVertType(grid.length, coord) === connectionCount);
}

function getVertType(size: number, coord: [number, number]) {
  return VERT_TYPE.MIDDLE - coord.filter(i => i === 0 || i === size - 1).length;
}

function buildGrid(nodes: GridNode[]) {
  // nodes.reverse();
  const dim = Math.sqrt(nodes.length);
  const grid: GridNode[][] = [];
  for (let i = 0; i < dim; i++) {
    grid.push([]);
  }
  const corners = nodes.filter(n => n.connections.length == 2);
  // Choose a corner for 0,0 and build from there
  let n = corners[0]!;
  grid[0]![0] = n;
  n.x = 0; n.y = 0;
  let pending: GridNode[] = [...n.connections];
  let placedCount = 1;
  while (pending.length > 0) {
    pending.forEach(n => {
      const placedConnections = n.connections.filter(c => c.x >= 0);
      let validPlacements: Set<string> | null = null;
      placedConnections.forEach(pc => {
        const open = new Set(openAdjacent(grid, pc.x, pc.y, n.connections.length).map(c => c.join(',')));
        if (validPlacements == null) {
          validPlacements = open;
        }
        validPlacements = validPlacements.intersection(open);
      });
      n.validPlacements = validPlacements ?? new Set();
    });
    pending = pending.filter(n => n.validPlacements?.size && n.x < 0);
    if (pending.length === 0) break;
    pending.sort((a, b) => a.validPlacements!.size - b.validPlacements!.size);
    n = pending.shift()!;

    if (!n.validPlacements?.size) {
      printMiniGrid(grid);
      throw new Error(`Couldn't place ${n.label}`);
    }
    const p = [...n.validPlacements!][0]!.split(',').map(i => parseInt(i)) as [number, number];

    n.x = p[0]; n.y = p[1];
    grid[n.y]![n.x] = n;

    placedCount++;

    n.connections.forEach(c => {
      if (c.x < 0) {
        pending.push(c);
      }
    });
  }
  console.log(`${nodes.length} nodes, ${placedCount} placed`);
  return grid;
}

function getCenter(grid: GridNode[][]) {
  const size = grid.length;
  const center = (size - 1) / 2;
  return grid[center]![center]?.label;
}

function printGrid(grid: GridNode[][]) {
  const size = grid.length;
  for (let row = 0; row < size; row++){
    let line = '';
    for (let col = 0; col < size; col++) {
      line += grid[row]?.[col] ? `${grid[row]![col]!.label} ` : '- ';
    }
    console.log(line);
  }
}

function printMiniGrid(grid: GridNode[][], highlightX?: number, highlightY?: number) {
  const size = grid.length;
  for (let row = 0; row < size; row++){
    let line = '';
    for (let col = 0; col < size; col++) {
      if (col === highlightX && row === highlightY) {
        line += '▣ ';
      } else {
        line += grid[row]?.[col] ? '■ ' : '▢ ';
      }
    }
    console.log(line);
  }
}

// rotate90CW(grid):
//     n = grid.length
//     result = new n × n grid
//     for row from 0 to n - 1:
//         for col from 0 to n - 1:
//             result[col][n - 1 - row] = grid[row][col]
//     return result
function rotateCW(grid: GridNode[][]) {
  const size = grid.length;
  const out: GridNode[][] = [];
  for (let y = 0; y < size; y++) {
    out[y] = [];
  }
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const x = size - 1 - row;
      const y = col;
      const node = grid[row]![col]!;
      out[y]![x] = node;
      node.x = x; node.y = y;
    }
  }
  return out;
}

function flipH(grid: GridNode[][]) {
  const size = grid.length;
  const out: GridNode[][] = [];
  for (let y = 0; y < size; y++) {
    out[y] = [];
  }
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const x = size - 1 - col;
      const y = row;
      const node = grid[row]![col]!;
      out[y]![x] = node;
      node.x = x; node.y = y;
    }
  }
  return out;
}

interface KnownPoint {
  label: number;
  x: number;
  y: number;
}

function findPoint(nodes: GridNode[], knownPoints: KnownPoint[], target: number) {
  // Anchor coordinates to first known point
  const [firstPoint, ...remainingPoints] = knownPoints;
  const firstNode = nodes.find(n => n.label === firstPoint!.label);
  if (!firstNode) return;
  const offset = [firstPoint!.x - firstNode.x, firstPoint!.y - firstNode.y];
  if (remainingPoints.every(p => {
    const node = nodes.find(n => n.label === p.label);
    return node && (node.x + offset[0]!) === p.x && (node.y + offset[1]!) === p.y;
  })) {
    const targetNode = nodes.find(n => n.label === target);
    return targetNode && [targetNode.x + offset[0]!, targetNode.y + offset[1]!];
  }
}

await solveDay(__dirname, {
  part1ExampleExpected: 6,
  solvePart1: (text) => {
    const defs = parseNodeDefinitions(text);
    const nodes = buildNetwork(defs);
    const grid = buildGrid(nodes);
    return getCenter(grid) ?? -1;
  },
  part2ExampleExpected: 1222,
  solvePart2: (text, isExample) => {
    const knownPoints: KnownPoint[] = isExample ? [
      { label: 1, x: 11, y: 20 },
      { label: 2, x: 10, y: 22 },
      { label: 3, x: 12, y: 20 }
    ] : [
      { label: 1, x: 47, y: 30 },
      { label: 2, x: 29, y: 59 },
      { label: 3, x: 56, y: 35 }
    ]
    const target = isExample ? 7 : 2026;

    const defs = parseNodeDefinitions(text);
    const nodes = buildNetwork(defs);
    let grid = buildGrid(nodes);

    for (let f = 0; f <= 1; f++) {
      if (f === 1) {
        grid = flipH(grid);
      }
      for (let r = 0; r < 4; r++) {
        let coord = findPoint(nodes, knownPoints, target);
        if (coord) {
          console.log(coord);
          return parseInt(coord.join(''));
        }
        grid = rotateCW(grid);
      }
    }

    return -1;
  },
});

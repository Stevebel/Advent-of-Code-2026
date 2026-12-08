import { solveDay } from "../../lib/day-handler";

const COLOR_IDX = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
};
const CYCLE_LEN = 6;
type COLOR = keyof typeof COLOR_IDX;

function parseInput(text: string) {
  return text.trim().split("").map(step => COLOR_IDX[step as COLOR]);
}

function distance(target: number, pos: number) {
  if (target > pos) {
    // Target color is in current cycle
    return target - pos;
  }
  // Target color is in next cycle
  return target + CYCLE_LEN - pos;
}

function hasColors(counts: number[]) {
  return counts.some(c => c > 0);
}

await solveDay(__dirname, {
  part1ExampleExpected: 23,
  solvePart1: (text) => {
    const steps = parseInput(text);
    let total = 0;
    let pos = 0;
    for (let target of steps) {
      let dist = distance(target, pos);
      total += dist;
      pos = target;
    }
    return total;
  },
  part2ExampleExpected: 103,
  solvePart2: (text) => {
    const targets = parseInput(text);
    let total = 0;
    let pos = 0;
    const colorCounts: number[] = [];
    for (let target of targets) {
      colorCounts[target] = (colorCounts[target] ?? 0) + 1;
    }
    while (hasColors(colorCounts)) {
      for (let offset of [0, 1, 2, 3, 4, 5].sort((a, b) => distance(b, pos) - distance(a, pos))) {
        const count = colorCounts[offset] ?? 0;
        if (count > 0) {
          colorCounts[offset] = 0;
          total += (count - 1) * 6 + distance(offset, pos);
          pos = offset;
        }
      }
    }
    return total;
  },
});

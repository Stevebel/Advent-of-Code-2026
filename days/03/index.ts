import { solveDay } from "../../lib/day-handler";
import { splitLines } from "../../lib/parse-helpers";

function getTestIntervals(n: number) {
  let numbers = Array.from({ length: n }, (_, i) => i + 1).reverse();
  return numbers;
  // const primes = [numbers.pop()];
  // while (numbers.length > 0) {
  //   const t = numbers.pop() ?? 1;
  //   primes.push(t);
  //   numbers = numbers.filter(i => i % t !== 0);
  // }
  // return primes;
}

function inBounds(x: number, y: number, width: number) {
  return x >= 0 && y >= 0 && x < width && y < width;
}

function getSquares(grid: boolean[][], direction: [number, number]) {
  if (!grid[0]) {
    return [];
  }
  const width = grid[0].length;
  let squares = [];
  for (let i = 0; i < width - 1; i++) {
    for (let j = 0; j < width - 1; j++) {
      if (!grid[i]?.[j]) {
        // No tree, can't form a square
        continue;
      }
      // Try to find the next corner
      for (let o = 1; o < width; o++) {
        const x = i + direction[0] * o;
        const y = j + direction[1] * o;
        if (!inBounds(x, y, width)) {
          break;
        }
        if (!grid[x]?.[y]) {
          continue;
        }
        // Other corners must be the same distance to form a square
        const x2 = x - o * direction[1];
        const y2 = y + o * direction[0];
        const x3 = x2 - o * direction[0];
        const y3 = y2 - o * direction[1];
        if (grid[x2]?.[y2] && grid[x3]?.[y3]) {
          squares.push(new Set([`(${i},${j})`, `(${x},${y})`, `(${x2},${y2})`, `(${x3},${y3})`]))
        }
      }
    }
  }
  return squares;
}

function setsEqual(a: Set<string>, b: Set<string>) {
  return a.size == b.size && a.isSubsetOf(b);
}

function getUnique(list: Set<string>[]) {
  let unique = [];
  while (list.length > 0) {
    const t = list.pop()!;
    unique.push(t);
    list = list.filter(i => !setsEqual(i, t));
  }
  return unique;
}

await solveDay(__dirname, {
  part1ExampleExpected: 91,
  solvePart1: (text) => {
    const grid = splitLines(text).map(line => line.split('').map(cell => cell === '#'));
    return getSquares(grid, [1, 0]).length;
  },
  part2ExampleExpected: 196,
  solvePart2: (text) => {
    const grid = splitLines(text).map(line => line.split('').map(cell => cell === '#'));
    const width = grid[0]?.length ?? 1;
    const intervals = getTestIntervals(width);
    let offsets: [number, number][] = [[1, 0]];
    for (let i = 0; i < intervals.length; i++) {
      for (let j = 0; j < intervals.length; j++) {
        offsets.push([intervals[i] ?? 0, intervals[j] ?? 0]);
      }
    }
    const directions = offsets;
    const squares = getUnique(directions.reduce((list, direction) => list.concat(getSquares(grid, direction)), [] as Set<string>[]));
    return squares.length;
  },
});

import { solveDay } from "../../lib/day-handler";
import { splitLines, splitLinesAsInts } from "../../lib/parse-helpers";

interface IdCount {
  id: number;
  count: number;
}

function getSortedIds(text: string) {
  const ids = splitLinesAsInts(text);
  const countMap: Record<number, IdCount> = {};
  const counts: IdCount[] = [];
  ids.forEach(id => {
    if (countMap[id]) {
      countMap[id].count++;
    } else {
      countMap[id] = { id, count: 1 };
      counts.push(countMap[id]);
    }
  });
  counts.sort((a, b) => b.count - a.count);
  return counts.map(c => c.id);
}

function combineTop3(list: number[]) {
  let total = 1;
  for (let i = 0; i < 3 && i < list.length; i++) {
    total *= list[i] ?? 0;
  }
  return total;
}

await solveDay(__dirname, {
  part1ExampleExpected: 186276,
  solvePart1: (text) => {
    const ids = getSortedIds(text);
    return combineTop3(ids);
  },
  part2ExampleExpected: 193050,
  solvePart2: (text) => {
    const ids = getSortedIds(text);
    return combineTop3(ids.reverse());
  }
});

import { COLOR_COUNT, parseColorList } from "../../lib/colors";
import { solveDay } from "../../lib/day-handler";
import { splitLines } from "../../lib/parse-helpers";

const UNKNOWN = -1;

function isRepeating(pattern: number[], test: number[]) {
  const patternLen = pattern.length;
  return patternLen <= test.length && test.every((num, i) => num === UNKNOWN || num === pattern[i % patternLen]);
}

function findMatching(pattern: number[], code: number[], offset: number): number {
  // Assuming that the pattern repeats, return a known value for the offset at any repitition
  if (pattern[offset] !== UNKNOWN) {
    return pattern[offset]!;
  }
  const len = pattern.length;
  for (let i = offset; i < code.length; i += len) {
    if (code[i] !== UNKNOWN) {
      return code[i]!;
    }
  }
  return 0;
}

function shortestPatternLength(code: number[], log = false) {
  for (let i = 1; i < code.length; i++) {
    const pattern = code.slice(0, i);
    // Populate unknowns which have known colors later in pattern. Default the rest to 0 since they only match other unknowns
    for (let j = 0; j < i; j++) {
      if (pattern[j] === UNKNOWN) {
        pattern[j] = findMatching(pattern, code, j);
      }
    }
    if (isRepeating(pattern, code)) {
      return i;
    }
  }
  return code.length;
}

await solveDay(__dirname, {
  part1ExampleExpected: 31,
  solvePart1: (text) => {
    const barcodes = splitLines(text).map(line => parseColorList(line));
    return barcodes.reduce((sum, code) => {
      const len = shortestPatternLength(code);
      return sum + len;
    }, 0);
  },
  part2ExampleExpected: 16,
  solvePart2: (text) => {
    const barcode = parseColorList(text.replaceAll('\n', ''));
    return shortestPatternLength(barcode, true);
  },
});

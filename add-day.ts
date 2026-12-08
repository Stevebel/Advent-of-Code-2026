import { argv, file } from "bun";
import { mkdir } from "node:fs/promises";
import { readdir, } from 'node:fs/promises';
import path from "node:path";
import { EXAMPLE_FILENAME, INPUT_FILENAME, INPUT_PATH } from "./lib/paths";
import { open } from "node:fs/promises";
import { $ } from 'bun';

const DAYS_PATH = 'days';

async function getDay() {
  const dirs = await readdir(DAYS_PATH);

  let day = argv[2];
  if (!day) {
    dirs.sort((a, b) => b.localeCompare(a));
    const lastDay = parseInt(dirs[0] ?? '0');
    day = (lastDay + 1).toString();
  }
  if (day.length < 2) {
    day = `0${day}`;
  }
  if (dirs.includes(day)) {
    console.error(`Day ${day} already exists`);
    return null;
  }
  console.log(`Adding Day ${day}`);
  return day;
}

function getIndexTs(day: string) {
  return `
  import { solveDay } from "../../lib/day-handler";

  await solveDay(__dirname, {
    part1ExampleExpected: 0,
    solvePart1: (text) => {
      return -1;
    },
    part2ExampleExpected: 0,
    solvePart2: (text) => {
      return -1;
    }
  });
  `;
}

const day = await getDay();
if (day) {
  const dayPath = path.join(DAYS_PATH, day);
  await mkdir(dayPath);
  const inputPath = path.join(dayPath, INPUT_PATH);
  await mkdir(inputPath);

  const exampleFilePath = path.join(inputPath, EXAMPLE_FILENAME);
  const exampleFile = await open(exampleFilePath, 'a');
  await exampleFile.close();

  const inputFilePath = path.join(inputPath, INPUT_FILENAME);
  const inputFile = await open(inputFilePath, 'a');
  await inputFile.close();

  const indexFilePath = path.join(dayPath, 'index.ts');
  file(indexFilePath).write(getIndexTs(day));
  await $`bun fmt ${indexFilePath}`;
}

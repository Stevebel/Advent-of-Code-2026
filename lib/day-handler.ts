import { readdir,  } from 'node:fs/promises';
import path from 'node:path';
import { EXAMPLE_FILENAME, INPUT_FILENAME, INPUT_PATH } from './paths';
import { file, type BunFile } from 'bun';
import { styleText } from 'node:util';

export interface DayConfig {
  part1ExampleExpected?: number,
  solvePart1: (text: string, isExample: boolean) => number,
  part2ExampleExpected?: number,
  solvePart2: (text: string, isExample: boolean) => number,
}

async function getInputFiles(dir: string) {
  try {
    return await readdir(path.join(dir, INPUT_PATH));
  } catch (e) {
    console.error(`Missing ${INPUT_PATH} directory`);
  }
  return null;
}

export async function solveDay(dir: string, config: DayConfig) {
  const inputFiles = await getInputFiles(dir);
  if (!inputFiles) {
    return;
  }
  const inputPath = path.join(dir, INPUT_PATH);
  const exampleFile = inputFiles.includes(EXAMPLE_FILENAME) && file(path.join(inputPath, EXAMPLE_FILENAME));
  const inputFile = inputFiles.includes(INPUT_FILENAME) && file(path.join(inputPath, INPUT_FILENAME));

  if (exampleFile) {
    const part1ExampleValue = config.solvePart1(await exampleFile.text(), true);
    if (config.part1ExampleExpected) {
      if (part1ExampleValue === config.part1ExampleExpected) {
        console.log(`Part 1 ${ styleText('green', 'VALIDATED!')}`);
      } else {
        console.error(`Part 1 Example failed validation: Got ${part1ExampleValue} but expected ${config.part1ExampleExpected}`);
      }
    } else {
      console.log(`Part 1 Example: ${part1ExampleValue}`);
    }
  }

  if (inputFile) {
    const part1Result = config.solvePart1(await inputFile.text(), false);
    console.log(`Part 1: ${ styleText('bold', part1Result.toString()) }`);
  }

  if (exampleFile) {
    const part2ExampleValue = config.solvePart2(await exampleFile.text(), true);
    if (config.part2ExampleExpected) {
      if (part2ExampleValue === config.part2ExampleExpected) {
        console.log(`Part 2 ${ styleText('green', 'VALIDATED!')}`);
      } else {
        console.error(`Part 2 Example failed validation: Got ${part2ExampleValue} but expected ${config.part2ExampleExpected}`);
      }
    } else {
      console.log(`Part 2 Example: ${part2ExampleValue}`);
    }
  }

  if (inputFile) {
    const part2Result = config.solvePart2(await inputFile.text(), false);
    console.log(`Part 2: ${ styleText('bold', part2Result.toString()) }`);
  }
}

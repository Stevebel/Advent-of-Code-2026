import { solveDay } from "../../lib/day-handler";

const BUTTON_DEFINITIONS = [
  {
    // [A] Append
    regex: /^(\d)$/,
    label: (a: number) => `Append ${a}`,
    apply: (input: number, a: number) => parseInt(input.toString() + a)
  },
  {
    // [*A] Multiply
    regex: /^\*(\d)$/,
    label: (a: number) => `Multiply by ${a}`,
    apply: (input: number, a: number) => input * a
  },
  {
    // [/A] Divide
    regex: /^\/(\d)$/,
    label: (a: number) => `Divide by ${a}`,
    apply: (input: number, a: number) => Math.floor(input / a)
  },
  {
    // [A->B] Replace
    regex: /^(\d)\->(\d)$/,
    label: (a: number, b: number) => `Replace ${a} with ${b}`,
    apply: (input: number, a: number, b: number) => parseInt(input.toString().replaceAll(a.toString(), b.toString()))
  },
  {
    // [oct] Octal
    regex: /^oct$/,
    label: () => 'Octal',
    apply: (input: number) => parseInt(input.toString(8))
  },
  {
    // [bksp] Backspace
    regex: /^bksp$/,
    label: () => 'Backspace',
    apply: (input: number) => parseInt(input.toString().slice(0, -1)) || 0
  }
];

type ButtonDefinition = typeof BUTTON_DEFINITIONS[number];

interface Button {
  definition: ButtonDefinition;
  a: number | undefined;
  b: number | undefined;
}

function safeParseInt(i: string | undefined) {
  return i ? parseInt(i) : undefined;
}

function getButtons(text: string): Button[] {
  const labels = text.split(/\s*\[(.+?)\]/).filter(s => s.trim());
  return labels.map(l => {
    for (const definition of BUTTON_DEFINITIONS) {
      const match = l.match(definition.regex);
      if (match) {
        return {
          definition,
          a: safeParseInt(match[1]),
          b: safeParseInt(match[2])
        } satisfies Button;
      }
    }
    throw new Error(`Unhandled button: ${l}`);
  });
}

const MAX_DEPTH = 3;
const MAX_DIGITS = 4;
const MAX_NUMBER = (10 ** MAX_DIGITS) - 1;

function formatButton(btn: Button) {
  return `[${btn.definition.label(btn.a ?? -1, btn.b ?? -1)}]`;
}

function findPossibleValuesWithMaxPresses(buttons: Button[], currValue: number, pressed: Button[], values: Set<number>) {
  if (pressed.length >= MAX_DEPTH) return;

  buttons.forEach(btn => {
    const newValue = btn.definition.apply(currValue, btn.a ?? -1, btn.b ?? -1);
    const newPressed = pressed.concat([btn]);
    // TODO: If we keep a set of values per depth we could skip search when value already in set @ depth
    if (!values.has(newValue)) {
      // console.log(`${newValue}: ${newPressed.map(p => formatButton(p)).join('')}`);
      values.add(newValue);
    }
    findPossibleValuesWithMaxPresses(buttons, newValue, newPressed, values);
  });
}

function findPossibleValuesWithMaxDigits(buttons: Button[], currValue: number, pressed: Button[], values: Set<number>) {
  if (currValue > MAX_NUMBER) return;

  buttons.forEach(btn => {
    const newValue = btn.definition.apply(currValue, btn.a ?? -1, btn.b ?? -1);
    const newPressed = pressed.concat([btn]);
    if (newValue <= MAX_NUMBER && !values.has(newValue)) {
      values.add(newValue);
      findPossibleValuesWithMaxDigits(buttons, newValue, newPressed, values);
    }
  });
}

await solveDay(__dirname, {
  part1ExampleExpected: 4268,
  solvePart1: (text) => {
    const buttons = getButtons(text);
    const values = new Set([0]);
    findPossibleValuesWithMaxPresses(buttons, 0, [], values);
    return values.values().reduce((sum, v) => sum + v, 0);
  },
  part2ExampleExpected: 35332647,
  solvePart2: (text) => {
    const buttons = getButtons(text);
    const values = new Set([0]);
    findPossibleValuesWithMaxDigits(buttons, 0, [], values);
    return values.values().reduce((sum, v) => sum + v, 0);
  },
});

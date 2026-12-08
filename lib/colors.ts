export const COLOR_IDX = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
};
export const COLOR_COUNT = 6;
export type ColorName = keyof typeof COLOR_IDX;

export function parseColorList(text: string) {
  return text.trim().split("").map(c => Object.hasOwn(COLOR_IDX, c) ? COLOR_IDX[c as ColorName] : -1);
}

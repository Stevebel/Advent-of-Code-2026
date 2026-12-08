export function splitLines(text: string) {
  return text.split('\n')
    .map(line => line.trim())
    .filter(line => line);
}

export function splitLinesAsInts(text: string) {
  return splitLines(text).map(line => parseInt(line));
}

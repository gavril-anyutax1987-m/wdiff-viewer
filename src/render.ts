import type { Token } from "./diff.ts";

const MARKERS: Record<Token["op"], [string, string]> = {
  equal: ["", ""],
  delete: ["[-", "-]"],
  insert: ["{+", "+}"],
};

export function renderToken(token: Token): string {
  const [open, close] = MARKERS[token.op];
  return `${open}${token.text}${close}`;
}

function tidy(line: string): string {
  return line
    .replace(/\s+([,.;:!?)\]])/g, "$1")
    .replace(/([(\[])\s+/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function renderGroup(tokens: Token[]): string {
  if (tokens.length === 0) {
    return "";
  }
  return tidy(tokens.map(renderToken).join(" "));
}

export function renderGroups(groups: Token[][]): string {
  return groups
    .map(renderGroup)
    .filter((line) => line.length > 0)
    .join("\n...\n");
}

export type Op = "equal" | "insert" | "delete";

export interface Token {
  text: string;
  op: Op;
}

export interface DiffStats {
  removed: number;
  added: number;
}

const WORD_PATTERN = /[A-Za-z0-9_]+|[^\sA-Za-z0-9_]/g;

export function tokenize(text: string): string[] {
  const matches = text.match(WORD_PATTERN);
  if (matches === null) {
    return [];
  }
  return matches;
}

function buildTable(left: string[], right: string[]): number[][] {
  const table: number[][] = [];
  for (let row = 0; row <= left.length; row += 1) {
    table.push(new Array<number>(right.length + 1).fill(0));
  }
  for (let i = left.length - 1; i >= 0; i -= 1) {
    for (let j = right.length - 1; j >= 0; j -= 1) {
      if (left[i] === right[j]) {
        table[i][j] = table[i + 1][j + 1] + 1;
      } else {
        table[i][j] = Math.max(table[i + 1][j], table[i][j + 1]);
      }
    }
  }
  return table;
}

export function diffWords(left: string[], right: string[]): Token[] {
  const table = buildTable(left, right);
  const tokens: Token[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      tokens.push({ text: left[i], op: "equal" });
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      tokens.push({ text: left[i], op: "delete" });
      i += 1;
    } else {
      tokens.push({ text: right[j], op: "insert" });
      j += 1;
    }
  }
  while (i < left.length) {
    tokens.push({ text: left[i], op: "delete" });
    i += 1;
  }
  while (j < right.length) {
    tokens.push({ text: right[j], op: "insert" });
    j += 1;
  }
  return tokens;
}

export function groupTokens(tokens: Token[], context: number): Token[][] {
  const keep: boolean[] = new Array<boolean>(tokens.length).fill(false);
  for (let index = 0; index < tokens.length; index += 1) {
    if (tokens[index].op === "equal") {
      continue;
    }
    const from = Math.max(0, index - context);
    const to = Math.min(tokens.length - 1, index + context);
    for (let cursor = from; cursor <= to; cursor += 1) {
      keep[cursor] = true;
    }
  }
  const groups: Token[][] = [];
  let current: Token[] = [];
  for (let index = 0; index < tokens.length; index += 1) {
    if (keep[index]) {
      current.push(tokens[index]);
    } else if (current.length > 0) {
      groups.push(current);
      current = [];
    }
  }
  if (current.length > 0) {
    groups.push(current);
  }
  return groups;
}

export function countChanges(tokens: Token[]): DiffStats {
  let removed = 0;
  let added = 0;
  for (const token of tokens) {
    if (token.op === "delete") {
      removed += 1;
    } else if (token.op === "insert") {
      added += 1;
    }
  }
  return { removed, added };
}

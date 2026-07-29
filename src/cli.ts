import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { countChanges, diffWords, groupTokens, tokenize } from "./diff.ts";
import { renderGroups } from "./render.ts";

export interface Options {
  left: string;
  right: string;
  context: number;
}

const USAGE = "usage: wdiff <left.txt> <right.txt> [--context N]";

function parseContext(raw: string): number {
  if (!/^\d+$/.test(raw)) {
    throw new Error(`--context must be a whole number, got ${raw}`);
  }
  return Number.parseInt(raw, 10);
}

export function parseArgs(argv: string[]): Options {
  const positional: string[] = [];
  let context = 2;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--context") {
      const raw = argv[index + 1];
      if (raw === undefined) {
        throw new Error("--context needs a value");
      }
      context = parseContext(raw);
      index += 1;
    } else if (arg.startsWith("--context=")) {
      context = parseContext(arg.slice("--context=".length));
    } else if (arg.startsWith("-") && arg !== "-") {
      throw new Error(`unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (positional.length !== 2) {
    throw new Error(`expected two input files, got ${positional.length}`);
  }
  return { left: positional[0], right: positional[1], context };
}

export function main(argv: string[]): number {
  if (argv.includes("--help") || argv.includes("-h")) {
    process.stdout.write(`${USAGE}\n`);
    return 0;
  }
  let options: Options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n${USAGE}\n`);
    return 2;
  }
  let leftText: string;
  let rightText: string;
  try {
    leftText = readFileSync(options.left, "utf8");
    rightText = readFileSync(options.right, "utf8");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`cannot read input: ${message}\n`);
    return 2;
  }
  const tokens = diffWords(tokenize(leftText), tokenize(rightText));
  const groups = groupTokens(tokens, options.context);
  const stats = countChanges(tokens);
  if (groups.length === 0) {
    process.stdout.write("no word changes\n");
    return 0;
  }
  process.stdout.write(`${renderGroups(groups)}\n`);
  process.stdout.write(`\n${stats.removed} removed, ${stats.added} added\n`);
  return 0;
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = main(process.argv.slice(2));
}

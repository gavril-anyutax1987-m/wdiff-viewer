import test from "node:test";
import assert from "node:assert/strict";

import type { Token } from "../src/diff.ts";
import { countChanges, diffWords, groupTokens, tokenize } from "../src/diff.ts";
import { parseArgs } from "../src/cli.ts";

test("tokenize keeps words and punctuation", () => {
  assert.deepEqual(tokenize("Hello, world!"), ["Hello", ",", "world", "!"]);
});

test("tokenize returns empty list for blank input", () => {
  assert.deepEqual(tokenize("   "), []);
  assert.deepEqual(tokenize(""), []);
});

test("identical texts produce only equal tokens", () => {
  const tokens = diffWords(tokenize("a b c"), tokenize("a b c"));
  assert.equal(tokens.every((token) => token.op === "equal"), true);
  assert.deepEqual(tokens.map((token) => token.text), ["a", "b", "c"]);
});

test("replacement marks one delete and one insert", () => {
  const tokens = diffWords(tokenize("the quick fox"), tokenize("the slow fox"));
  assert.deepEqual(
    tokens.map((token) => `${token.op}:${token.text}`),
    ["equal:the", "delete:quick", "insert:slow", "equal:fox"],
  );
});

test("insertion in the middle keeps surrounding words", () => {
  const tokens = diffWords(tokenize("alpha gamma"), tokenize("alpha beta gamma"));
  assert.deepEqual(
    tokens.map((token) => `${token.op}:${token.text}`),
    ["equal:alpha", "insert:beta", "equal:gamma"],
  );
});

test("groupTokens collapses long equal runs", () => {
  const tokens = diffWords(tokenize("a b c d e f g h"), tokenize("a b c d e f g X"));
  const groups = groupTokens(tokens, 1);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].map((token) => token.text), ["g", "h", "X"]);
});

test("groupTokens splits distant changes", () => {
  const tokens: Token[] = [
    { text: "a", op: "delete" },
    { text: "b", op: "equal" },
    { text: "c", op: "equal" },
    { text: "d", op: "equal" },
    { text: "e", op: "insert" },
  ];
  const groups = groupTokens(tokens, 1);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].map((token) => token.text), ["a", "b"]);
  assert.deepEqual(groups[1].map((token) => token.text), ["d", "e"]);
});

test("groupTokens with zero context keeps only changes", () => {
  const tokens = diffWords(tokenize("one two three"), tokenize("one four three"));
  const groups = groupTokens(tokens, 0);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].map((token) => token.op), ["delete", "insert"]);
});

test("countChanges reports both directions", () => {
  const tokens = diffWords(tokenize("red green blue"), tokenize("red blue amber"));
  const stats = countChanges(tokens);
  assert.equal(stats.removed, 1);
  assert.equal(stats.added, 1);
});

test("parseArgs defaults to context two", () => {
  const options = parseArgs(["a.txt", "b.txt"]);
  assert.equal(options.context, 2);
  assert.equal(options.left, "a.txt");
  assert.equal(options.right, "b.txt");
});

test("parseArgs accepts the equals form", () => {
  assert.equal(parseArgs(["a.txt", "b.txt", "--context=0"]).context, 0);
  assert.equal(parseArgs(["a.txt", "b.txt", "--context", "5"]).context, 5);
});

test("parseArgs rejects bad input", () => {
  assert.throws(() => parseArgs(["a.txt"]), /expected two input files/);
  assert.throws(() => parseArgs(["a.txt", "b.txt", "--context"]), /needs a value/);
  assert.throws(() => parseArgs(["a.txt", "b.txt", "--context", "-1"]), /whole number/);
  assert.throws(() => parseArgs(["a.txt", "b.txt", "--colour"]), /unknown option/);
});

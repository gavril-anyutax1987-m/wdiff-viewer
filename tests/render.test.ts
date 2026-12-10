import test from "node:test";
import assert from "node:assert/strict";

import type { Token } from "../src/diff.ts";
import { renderGroup, renderGroups, renderToken } from "../src/render.ts";

test("renderToken marks deletes and inserts", () => {
  assert.equal(renderToken({ text: "quick", op: "delete" }), "[-quick-]");
  assert.equal(renderToken({ text: "slow", op: "insert" }), "{+slow+}");
  assert.equal(renderToken({ text: "fox", op: "equal" }), "fox");
});

test("renderGroup joins tokens with single spaces", () => {
  const tokens: Token[] = [
    { text: "the", op: "equal" },
    { text: "quick", op: "delete" },
    { text: "slow", op: "insert" },
    { text: "fox", op: "equal" },
  ];
  assert.equal(renderGroup(tokens), "the [-quick-] {+slow+} fox");
});

test("renderGroup pulls punctuation tight", () => {
  const tokens: Token[] = [
    { text: "done", op: "equal" },
    { text: ".", op: "equal" },
  ];
  assert.equal(renderGroup(tokens), "done.");
});

test("renderGroups separates groups with an ellipsis line", () => {
  const groups: Token[][] = [
    [{ text: "a", op: "delete" }],
    [{ text: "b", op: "insert" }],
  ];
  assert.equal(renderGroups(groups), "[-a-]\n...\n{+b+}");
});

test("renderGroups returns an empty string for no groups", () => {
  assert.equal(renderGroups([]), "");
});

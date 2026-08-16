# wdiff-viewer

A small word-level diff viewer for short texts. It compares two files, marks
deleted and inserted words inline, and prints only the regions around changes
so long matching stretches stay out of the way.

## Why it exists

Line diffs are noisy when a single sentence is rewritten. Working on words
instead makes proofreading of notes, prompts, and config snippets easier to
scan.

## Behaviour

- Tokens are words (`[A-Za-z0-9_]+`) plus individual punctuation marks.
- Alignment uses a longest-common-subsequence table, so output is stable.
- Deleted words appear as `[-word-]`, inserted words as `{+word+}`.
- `--context N` keeps N unchanged tokens on each side of a change (default 2).
- Unchanged runs longer than the context window collapse into `...`.
- Empty files, identical files, and punctuation-only files are handled.
- Exit code is 0 after a comparison, 2 on bad arguments or unreadable files.

## Usage

```sh
node --experimental-strip-types src/cli.ts before.txt after.txt --context 2
```

```
[-the-] quick {+slow+} brown fox
...
jumps over the lazy dog

1 removed, 1 added
```

## Known limits

- The table is O(n*m); inputs beyond a few thousand words get slow.
- Whitespace differences are ignored, only token order matters.
- Output is plain text; there is no colour or pager integration.

## Tests

```sh
node --test --experimental-strip-types tests/
```

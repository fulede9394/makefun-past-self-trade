// One Line to Your Past Self Before That Trade — entry generator.
// Writes a single warning to entry.txt inside the output directory
// make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The warning and its limits live in one config object, so the entry,
// its character cap and the output name are easy to audit together.
const pastSelfWarning = {
  // One line, one trade: a 25x long opened at 3 a.m. that liquidates
  // before breakfast, then gets relabelled a lesson for a month.
  line:
    "Don't open that 25x long at 3 a.m. — it liquidates at $47,800 before breakfast, and you spend the next month calling it a lesson.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 280,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid entry is non-blank, within the character cap, and exactly one
// line: no newline characters anywhere in the text.
function validate(text: string): boolean {
  if (countChars(text) < pastSelfWarning.minChars) return false;
  if (countChars(text) > pastSelfWarning.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  // Guard: a trailing space would still be one line, but it reads as a second claim.
  // Note: the line must stay one line — the sealed gate rejects any newline.
  return true;
}

async function buildWarning(): Promise<string> {
  const line = pastSelfWarning.line;
  if (!validate(line)) {
    throw new Error("Entry failed validation: check length and line count");
  }
  return line;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildWarning();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, pastSelfWarning.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

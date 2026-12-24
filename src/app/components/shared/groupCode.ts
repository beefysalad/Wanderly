export const CODE_LENGTH = 6;

/** What was typed or pasted, reduced to a group code: letters and digits, in capitals, at most six. */
export const cleanCode = (value: string) =>
  value
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, CODE_LENGTH);

/** Why a code can't be looked up yet, or null when it's complete. */
export const codeProblem = (code: string) =>
  code.length === CODE_LENGTH ? null : "A group code has six characters.";

/** A code as one entry per cell, padded with empty ones. */
export const toCodeChars = (code: string) => Array.from({ length: CODE_LENGTH }, (_, index) => code[index] ?? "");

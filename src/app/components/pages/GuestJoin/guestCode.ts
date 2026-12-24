export const CODE_LENGTH = 6;

/** What was typed or pasted, reduced to the characters a code can have. */
export const cleanCode = (value: string) => value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

/** A code as one entry per input box, padded with empty ones. */
export const toCodeChars = (code: string) => Array.from({ length: CODE_LENGTH }, (_, index) => code[index] ?? "");

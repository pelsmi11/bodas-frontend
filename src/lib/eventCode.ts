/**
 * Accepts a Meet-style code typed any way ("ABC DEFG HIJ", "abcdefghij") and returns
 * "abc-defg-hij". Anything else (older codes) passes through trimmed, case kept.
 */
export const normalizeEventCode = (input: string): string => {
  const trimmed = input.trim();
  const letters = trimmed.replace(/[\s-]/g, "");
  if (!/^[a-z]{10}$/i.test(letters)) return trimmed;
  const code = letters.toLowerCase();
  return `${code.slice(0, 3)}-${code.slice(3, 7)}-${code.slice(7)}`;
};

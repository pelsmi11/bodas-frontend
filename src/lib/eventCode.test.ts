import { describe, expect, it } from "vitest";
import { normalizeEventCode } from "./eventCode";

describe("normalizeEventCode", () => {
  it.each([
    ["abc-defg-hij", "abc-defg-hij"],
    ["ABC-DEFG-HIJ", "abc-defg-hij"],
    ["abcdefghij", "abc-defg-hij"],
    ["  abc defg hij ", "abc-defg-hij"],
  ])("reads %j as a Meet-style code", (input, code) => {
    expect(normalizeEventCode(input)).toBe(code);
  });

  it.each([
    ["aZ3kQ9xT", "aZ3kQ9xT"],
    [" local-test ", "local-test"],
    ["abcdefghijk", "abcdefghijk"],
  ])("keeps older codes as typed: %j", (input, code) => {
    expect(normalizeEventCode(input)).toBe(code);
  });
});

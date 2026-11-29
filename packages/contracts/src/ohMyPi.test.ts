import { describe, expect, it } from "@effect/vitest";

import { isOhMyPiCommand } from "./ohMyPi.ts";

describe("isOhMyPiCommand", () => {
  it("matches the omp executable by basename only", () => {
    expect(isOhMyPiCommand("omp")).toBe(true);
    expect(isOhMyPiCommand(" C:\\Users\\me\\AppData\\Local\\omp\\OMP.EXE ")).toBe(true);
    expect(isOhMyPiCommand("/usr/local/bin/omp")).toBe(true);
    expect(isOhMyPiCommand("omp-acp")).toBe(false);
    expect(isOhMyPiCommand("/opt/omp/bin/node")).toBe(false);
    expect(isOhMyPiCommand(undefined)).toBe(false);
  });
});

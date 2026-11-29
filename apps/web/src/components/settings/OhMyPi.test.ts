import type { AcpRegistrySearchAgent } from "@t3tools/contracts/acpRegistry";
import { describe, expect, it } from "vite-plus/test";

import { OH_MY_PI_SEARCH_AGENT, withOhMyPiAgent } from "./OhMyPi";

const registryAgent = (id: string): AcpRegistrySearchAgent => ({
  ...OH_MY_PI_SEARCH_AGENT,
  id,
  name: id,
  description: "",
});

describe("withOhMyPiAgent", () => {
  it("pins Oh My Pi first and drops the registry's own entry for it", () => {
    const listed = withOhMyPiAgent([registryAgent("oh-my-pi"), registryAgent("devin")], "");
    expect(listed?.map((agent) => agent.id)).toEqual(["omp", "devin"]);
  });

  it("lists it without a registry response, for a search that names it", () => {
    expect(withOhMyPiAgent(null, " Oh my")).toEqual([OH_MY_PI_SEARCH_AGENT]);
  });

  it("leaves an unrelated search alone, even when the registry also has omp", () => {
    expect(withOhMyPiAgent(null, "devin")).toBeNull();
    expect(withOhMyPiAgent([registryAgent("omp"), registryAgent("devin")], "devin")).toEqual([
      registryAgent("devin"),
    ]);
  });
});

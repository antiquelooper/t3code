import { isConfiguredAcpRegistryAgent } from "@t3tools/client-runtime/acp-agents";
import { providerInstanceName } from "@t3tools/client-runtime/provider-instance-settings";
import type { AcpRegistrySearchAgent } from "@t3tools/contracts/acpRegistry";
import { ProviderDriverKind, ProviderInstanceId } from "@t3tools/contracts/providerInstance";
import { describe, expect, it } from "vite-plus/test";

import {
  applyProviderInstanceSettings,
  deriveProviderInstanceEntries,
} from "../../providerInstances";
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

describe("isConfiguredAcpRegistryAgent", () => {
  it("counts a local omp command as the built-in Oh My Pi, and no other local command", () => {
    const local = (commandPath: string) => ({
      acp: { driver: "acpRegistry", config: { source: "local", commandPath } },
    });
    expect(isConfiguredAcpRegistryAgent(local("C:\\bin\\omp.exe"), "omp")).toBe(true);
    expect(isConfiguredAcpRegistryAgent(local("dsh"), "omp")).toBe(false);
    expect(isConfiguredAcpRegistryAgent(local("omp"), "devin")).toBe(false);
  });
});

describe("providerInstanceName", () => {
  it("names an unnamed local omp command Oh My Pi, and no other local command", () => {
    const local = (commandPath: string) => ({
      driver: ProviderDriverKind.make("acpRegistry"),
      config: { source: "local", commandPath },
    });
    expect(providerInstanceName(local("omp"))).toBe("Oh My Pi");
    expect(providerInstanceName({ ...local("omp"), displayName: "Work omp" })).toBe("Work omp");
    expect(providerInstanceName(local("dsh"))).not.toBe("Oh My Pi");
  });
});

describe("provider icon metadata", () => {
  it("brands a local omp command as Oh My Pi", () => {
    const instanceId = ProviderInstanceId.make("local-omp");
    const driver = ProviderDriverKind.make("acpRegistry");
    const entries = (commandPath: string) =>
      applyProviderInstanceSettings(
        deriveProviderInstanceEntries([
          {
            instanceId,
            driver,
            enabled: true,
            installed: true,
            version: null,
            status: "ready",
            auth: { status: "authenticated" },
            checkedAt: "2026-01-01T00:00:00.000Z",
            models: [],
            slashCommands: [],
            skills: [],
          },
        ]),
        {
          providerInstances: {
            [instanceId]: { driver, enabled: true, config: { source: "local", commandPath } },
          },
          projectSettingsOverrides: {},
        },
        null,
      );
    expect(entries("C:\\Users\\me\\AppData\\Local\\omp\\omp.exe")[0]?.acpRegistryAgentId).toBe(
      "omp",
    );
    expect(entries("dsh")[0]?.acpRegistryAgentId).toBeUndefined();
  });
});

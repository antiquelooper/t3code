import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { ProviderInstanceId } from "@t3tools/contracts/providerInstance";
import * as IdAllocator from "@t3tools/provider-core/server/IdAllocator";
import * as McpProviderSessions from "@t3tools/provider-core/server/McpProviderSessions";
import * as ProviderEventLoggers from "@t3tools/provider-core/server/ProviderEventLoggers";
import * as TestProviderHost from "@t3tools/provider-testing/TestProviderHost";
import { expect, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Schema from "effect/Schema";

import { AcpRegistrySettings } from "../settings.ts";
import * as AcpRegistryRuntimeCoordinator from "./AcpRegistryRuntimeCoordinator.ts";
import * as AcpRegistrySupport from "./AcpRegistrySupport.ts";
import { AcpRegistryDriver } from "./driver.ts";

const driverLayer = TestProviderHost.layer({ runBackgroundWork: false }).pipe(
  Layer.provideMerge(AcpRegistryRuntimeCoordinator.layer),
  Layer.provideMerge(IdAllocator.layer),
  Layer.provideMerge(McpProviderSessions.layer),
  Layer.provideMerge(
    Layer.succeed(
      ProviderEventLoggers.ProviderEventLoggers,
      ProviderEventLoggers.NoOpProviderEventLoggers,
    ),
  ),
  Layer.provideMerge(Layer.mergeAll(NodeServices.layer, NodeCrypto.layer)),
);

const decodeSettings = Schema.decodeSync(AcpRegistrySettings);

const unusedCatalog: AcpRegistrySupport.AcpRegistryCatalog["Service"] = {
  search: () => Effect.die("unused search"),
  prepare: () => Effect.die("unused prepare"),
  refreshIndex: () => Effect.succeed(false),
  invalidateIndex: () => Effect.void,
  inspect: () => Effect.die("inspected during creation"),
  resolve: () => Effect.die("unused resolve"),
  uninstallManagedBinary: () => Effect.die("unused uninstall"),
};

it.layer(driverLayer, { excludeTestServices: true })("AcpRegistryDriver Oh My Pi", (it) => {
  it.effect("names a local omp instance Oh My Pi unless the user named it", () =>
    Effect.gen(function* () {
      const create = (displayName: string | undefined) =>
        AcpRegistryDriver.create({
          instanceId: ProviderInstanceId.make("acpRegistry_test"),
          displayName,
          enabled: true,
          environment: [],
          config: decodeSettings({ source: "local", commandPath: "C:\\tools\\omp.exe" }),
        }).pipe(Effect.provideService(AcpRegistrySupport.AcpRegistryCatalog, unusedCatalog));
      expect((yield* create(undefined)).displayName).toBe("Oh My Pi");
      expect((yield* create("Work omp")).displayName).toBe("Work omp");
    }),
  );
});

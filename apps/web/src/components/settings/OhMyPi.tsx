import type { AcpRegistrySearchAgent } from "@t3tools/contracts/acpRegistry";
import {
  OH_MY_PI_AGENT_ID,
  OH_MY_PI_NAME,
  OH_MY_PI_REGISTRY_AGENT_IDS,
} from "@t3tools/contracts/ohMyPi";

import type { Icon } from "../Icons";

export const OhMyPiIcon: Icon = (props) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...props}>
    <path d="M2 3h12v2H10v9H8V5H7v7H5V5H2z" />
  </svg>
);

/** Built-in entry for Add provider. It adds a local `omp acp` command, not a registry download. */
export const OH_MY_PI_SEARCH_AGENT: AcpRegistrySearchAgent = {
  id: OH_MY_PI_AGENT_ID,
  name: OH_MY_PI_NAME,
  version: "local",
  description: "",
  authors: [],
  license: "MIT",
  website: "https://omp.sh",
  repository: "https://github.com/can1357/oh-my-pi",
  icon: null,
  distribution: "binary",
  integrity: "registry",
};

/** Lists the built-in Oh My Pi first when the search text is empty or fits it, and drops registry duplicates. */
export function withOhMyPiAgent(
  registryAgents: ReadonlyArray<AcpRegistrySearchAgent> | null,
  query: string,
): ReadonlyArray<AcpRegistrySearchAgent> | null {
  const rest =
    registryAgents?.filter((agent) => !OH_MY_PI_REGISTRY_AGENT_IDS.includes(agent.id)) ?? null;
  const text = query.trim().toLowerCase();
  const { name, id } = OH_MY_PI_SEARCH_AGENT;
  return [name, id].some((field) => field.toLowerCase().includes(text))
    ? [OH_MY_PI_SEARCH_AGENT, ...(rest ?? [])]
    : rest;
}

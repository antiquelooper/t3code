/** Oh My Pi (`omp`) is built in: it launches the locally installed, self-updating `omp acp`. */
export const OH_MY_PI_AGENT_ID = "omp";
export const OH_MY_PI_NAME = "Oh My Pi";
export const OH_MY_PI_LOCAL_CONFIG = {
  source: "local",
  commandPath: "omp",
  commandArgs: ["acp"],
} as const;
/** Registry entries for the same agent. The built-in entry wins, so they are not listed twice. */
export const OH_MY_PI_REGISTRY_AGENT_IDS: ReadonlyArray<string> = [
  OH_MY_PI_AGENT_ID,
  "omp-acp",
  "oh-my-pi",
];

export function isOhMyPiCommand(commandPath: unknown): boolean {
  return (
    typeof commandPath === "string" &&
    /^omp(\.exe|\.cmd)?$/i.test(commandPath.trim().split(/[\\/]/).pop() ?? "")
  );
}

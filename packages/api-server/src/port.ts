/** Listen port: API_PORT, then PORT, then 4000. Empty values are ignored. */
export function resolveListenPort(env: Record<string, string | undefined> = process.env): number {
  const raw = [env.API_PORT, env.PORT].find((value) => value !== undefined && value.trim() !== '');
  if (raw === undefined) return 4000;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid API port "${raw}". Set API_PORT to a number between 0 and 65535.`);
  }
  return port;
}

export function getEnv(name: string): string | undefined {
  const value = import.meta.env[name];
  if (typeof value !== "string" || value.trim() === "") {
    return undefined;
  }
  return value;
}

export function normalizeTagName(input: string): string {
  return input.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en-US");
}

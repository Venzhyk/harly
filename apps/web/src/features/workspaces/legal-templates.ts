export type Jurisdiction = "eu" | "us" | "cl" | "br" | "other";

/** Restore legal template tokens after they pass through ICU catalog validation. */
export function decodeLegalTemplateTokens(text: string): string {
  return text.replaceAll(/⟦([^⟧]+)⟧/g, "{{$1}}");
}

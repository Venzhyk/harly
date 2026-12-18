export type Jurisdiction = "eu" | "us" | "cl" | "br" | "other";

/** Restore legal template tokens after they pass through ICU catalog validation. */
export function decodeLegalTemplateTokens(text: string): string {
  return text.replaceAll(/⟦([^⟧]+)⟧/g, "{{$1}}");
}

/** Fill a catalog-backed template while evaluating its optional sections. */
export function renderLegalTemplate(
  template: string,
  vars: Record<string, string>,
): string {
  let result = decodeLegalTemplateTokens(template).replace(
    /\{\{#(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g,
    (_, key: string, content: string) =>
      vars[key]
        ? Object.entries(vars).reduce(
            (text, [name, value]) => text.replaceAll(`{{${name}}}`, value),
            content,
          )
        : "",
  );

  for (const [key, value] of Object.entries(vars)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result;
}

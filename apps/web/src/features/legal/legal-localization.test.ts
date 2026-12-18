import { describe, expect, it } from "vitest";

import en from "../../../messages/en.json";
import uk from "../../../messages/uk.json";
import { localizeDemoNotice, mergeDemoLegalPages } from "./data";
import {
  decodeLegalTemplateTokens,
  renderLegalTemplate,
} from "@/features/workspaces/legal-templates";
import { toHtml } from "./render-markdown";

const jurisdictions = ["eu", "us", "cl", "br", "other"] as const;
const pageKeys = [
  "privacyPolicy",
  "termsOfService",
  "cookiePolicy",
  "candidateNotice",
  "aiTransparencyNotice",
] as const;

describe("legal localization catalogs", () => {
  it("provides all 25 canonical template messages with preserved token signatures", () => {
    const english = en.features.workspaces.legalSettingsCard.templateContent;
    const ukrainian = uk.features.workspaces.legalSettingsCard.templateContent;

    for (const jurisdiction of jurisdictions) {
      for (const page of pageKeys) {
        const source = english[jurisdiction][page];
        const decoded = decodeLegalTemplateTokens(source);
        const translated = decodeLegalTemplateTokens(ukrainian[jurisdiction][page]);
        expect(translated).not.toBe(decoded);
        expect((translated.match(/[А-Яа-яІіЇїЄєҐґ]/g) ?? []).length).toBeGreaterThan(50);
        expect(decoded.match(/\{\{[^}]+\}\}/g)?.sort()).toEqual(
          translated.match(/\{\{[^}]+\}\}/g)?.sort(),
        );
        expect(markupSignature(translated)).toEqual(markupSignature(decoded));
      }
    }
  });

  it("includes localized public legal UI and an explicit template translation notice", () => {
    expect(uk.features.legal.legalIndexView.title).not.toBe(en.features.legal.legalIndexView.title);
    expect(uk.features.workspaces.legalSettingsCard.templateTranslationNotice).toContain("не пройшов юридичної перевірки");
    expect(uk.features.workspaces.legalSettingsCard.templateTranslationNotice).toContain("кваліфікований юрист");
    expect(uk.features.workspaces.legalSettingsCard.templateTranslationNotice).toContain("вручну замініть маркер штату");
    expect(uk.features.legal.demoContent.disclaimer).not.toBe(en.features.legal.demoContent.disclaimer);
  });

  it("identifies the US state as a manual template field", () => {
    const usTerms = uk.features.workspaces.legalSettingsCard.templateContent.us.termsOfService;
    const decodedUsTerms = decodeLegalTemplateTokens(usTerms);
    expect(decodedUsTerms).toContain("{{STATE}}");
    expect(renderLegalTemplate(usTerms, {})).toContain("{{STATE}}");
  });

  it("fills missing and empty demo pages while preserving authored content byte for byte", () => {
    const authored = '<h2>Privacy</h2>  <p>Customer wording &amp; markup.</p>\n';
    const merged = mergeDemoLegalPages(
      { privacyPolicy: authored, termsOfService: "" },
      { privacyPolicy: "demo privacy", termsOfService: "demo terms", cookiePolicy: "demo cookies" },
    );

    expect(merged.privacyPolicy).toBe(authored);
    expect(toHtml(authored)).toBe(authored);
    expect(merged.termsOfService).toBe("demo terms");
    expect(merged.cookiePolicy).toBe("demo cookies");
  });

  it("renders a Ukrainian template with optional fields and keeps omitted sections out", () => {
    const template = uk.features.workspaces.legalSettingsCard.templateContent.eu.privacyPolicy;
    const vars = {
      DATE: "18 грудня 2026 р.",
      ENTITY_NAME: "Приклад ТОВ",
      ENTITY_ADDRESS: "вул. Прикладна, 1",
      ENTITY_EMAIL: "privacy@example.test",
      ENTITY_WEBSITE: "https://example.test",
      DPO: "dpo@example.test",
      DPO_EMAIL: "dpo@example.test",
      RETENTION_APPLICANTS: "6",
      RETENTION_TALENT_POOL: "24",
    };
    const rendered = renderLegalTemplate(template, vars);
    expect(rendered).toContain("# Політика конфіденційності");
    expect(rendered).toContain("**Відповідальний за захист даних:**");
    expect(rendered).toContain("dpo@example.test");
    expect(rendered).toContain("https://example.test");
    expect(rendered).not.toMatch(/⟦[^⟧]+⟧|\{\{[^}]+\}\}/);

    const withoutOptionalSections = renderLegalTemplate(template, {
      ...vars,
      DPO: "",
      DPO_EMAIL: "",
      ENTITY_WEBSITE: "",
    });
    expect(withoutOptionalSections).not.toContain("Відповідальний за захист даних");
    expect(withoutOptionalSections).not.toContain("ENTITY_WEBSITE");
  });

  it("localizes only the demo disclaimer token, leaving demo legal prose intact", () => {
    const source = "{{DEMO_NOTICE}}<p>Fictional policy body.</p>";
    expect(localizeDemoNotice({ privacyPolicy: source }, "<em>Демо-зразок.</em>").privacyPolicy)
      .toBe("<em>Демо-зразок.</em><p>Fictional policy body.</p>");
  });
});

function markupSignature(markdown: string) {
  return {
    headings: [...markdown.matchAll(/^(#{1,6})\s/gm)].map((match) => match[1].length),
    unorderedLists: (markdown.match(/^- /gm) ?? []).length,
    orderedLists: (markdown.match(/^\d+\. /gm) ?? []).length,
    blockquotes: (markdown.match(/^> /gm) ?? []).length,
    tables: (markdown.match(/^\|/gm) ?? []).length,
    horizontalRules: (markdown.match(/^---$/gm) ?? []).length,
    links: [...markdown.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((match) => match[1]),
    strong: (markdown.match(/\*\*/g) ?? []).length,
  };
}

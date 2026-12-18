import { createElement, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { negotiateLocale } from "@/i18n/negotiate";
import GlobalError from "./global-error";

const snapshot = vi.hoisted(() => ({ browser: false }));

vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useSyncExternalStore: <T,>(
      _subscribe: (notify: () => void) => () => void,
      getSnapshot: () => T,
      getServerSnapshot?: () => T,
    ): T =>
      snapshot.browser
        ? getSnapshot()
        : (getServerSnapshot?.() ?? getSnapshot()),
  };
});

function findButton(
  node: ReactNode,
): ReactElement<{ onClick: () => void }> | null {
  if (!isValidElement(node)) return null;
  if (node.type === "button") {
    return node as ReactElement<{ onClick: () => void }>;
  }
  const children = (node.props as { children?: ReactNode }).children;
  for (const child of Array.isArray(children) ? children : [children]) {
    const button = findButton(child);
    if (button) return button;
  }
  return null;
}

describe("global error boundary locale fallback", () => {
  beforeEach(() => {
    snapshot.browser = false;
  });

  it("negotiates Ukrainian browser tags and falls back for unsupported languages", () => {
    expect(negotiateLocale("uk-UA,uk;q=0.9,en;q=0.8")).toBe("uk");
    expect(negotiateLocale("pl-PL,ja;q=0.8")).toBe("en");
  });

  it("renders the English server snapshot without application context", () => {
    const markup = renderToStaticMarkup(
      createElement(GlobalError, {
        error: new Error("synthetic render failure"),
        retry: () => undefined,
      }),
    );

    expect(markup).toContain('<html lang="en">');
    expect(markup).toContain("Something went wrong");
    expect(markup).toContain(
      "The application could not render this page. Try again, or return to Harly if the problem continues.",
    );
    expect(markup).toContain(">Try again</button>");
  });

  it("renders Ukrainian copy and lang from the browser snapshot", () => {
    snapshot.browser = true;
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { languages: ["uk-UA", "en-US"], language: "en-US" },
    });
    const retry = vi.fn();
    const errorPage = GlobalError({
      error: new Error("synthetic render failure"),
      retry,
    });
    const markup = renderToStaticMarkup(errorPage);

    expect(markup).toContain('<html lang="uk">');
    expect(markup).toContain("Сталася помилка");
    expect(markup).toContain(
      "Не вдалося відобразити цю сторінку. Спробуйте ще раз або поверніться до Harly, якщо проблема не зникне.",
    );
    expect(markup).toContain(">Спробувати ще раз</button>");

    findButton(errorPage)?.props.onClick();
    expect(retry).toHaveBeenCalledOnce();
  });

  it("falls back to English for an unsupported browser locale", () => {
    snapshot.browser = true;
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { languages: ["pl-PL", "ja"], language: "pl-PL" },
    });
    const markup = renderToStaticMarkup(
      createElement(GlobalError, {
        error: new Error("synthetic render failure"),
        retry: () => undefined,
      }),
    );

    expect(markup).toContain('<html lang="en">');
    expect(markup).toContain("Something went wrong");
  });
});

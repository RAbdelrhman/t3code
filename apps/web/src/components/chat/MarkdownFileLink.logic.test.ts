import { describe, expect, it } from "vite-plus/test";

import { isLocalHtmlFilePath, shouldOpenLocalHtmlFileLinkInEditor } from "./MarkdownFileLink.logic";

const plainLeftClick = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
} as const;

describe("isLocalHtmlFilePath", () => {
  it.each([
    "reports/summary.html",
    "reports/SUMMARY.HTM",
    "reports/Q1 Report.HtMl",
    "C:\\Users\\demo\\My Reports\\Q1 Summary.html",
    "C:/Users/demo/My Reports/Index.HtM",
    "reports/summary.html:12",
    "reports/summary.html#L12",
  ])("matches local HTML file path %s", (path) => {
    expect(isLocalHtmlFilePath(path)).toBe(true);
  });

  it.each([
    "",
    ".html",
    "dir/.htm",
    "reports/site.html/",
    "C:\\reports\\site.html\\",
    "docs/spec.pdf",
    "docs/readme.md",
    "docs/index.html.bak",
    "docs/page.xhtml",
  ])("excludes non-HTML or directory path %s", (path) => {
    expect(isLocalHtmlFilePath(path)).toBe(false);
  });
});

describe("shouldOpenLocalHtmlFileLinkInEditor", () => {
  it("opens local HTML files in the preferred editor only when opted in on an unmodified primary click", () => {
    expect(
      shouldOpenLocalHtmlFileLinkInEditor({
        preference: "editor",
        path: "C:\\Users\\demo\\My Reports\\Q1 Summary.HTML",
        isDirectory: false,
        canOpenInEditor: true,
        event: plainLeftClick,
      }),
    ).toBe(true);

    expect(
      shouldOpenLocalHtmlFileLinkInEditor({
        preference: "preview",
        path: "reports/summary.html",
        isDirectory: false,
        canOpenInEditor: true,
        event: plainLeftClick,
      }),
    ).toBe(false);

    expect(
      shouldOpenLocalHtmlFileLinkInEditor({
        preference: "editor",
        path: "reports/summary.html",
        isDirectory: true,
        canOpenInEditor: true,
        event: plainLeftClick,
      }),
    ).toBe(false);

    expect(
      shouldOpenLocalHtmlFileLinkInEditor({
        preference: "editor",
        path: "reports/summary.html",
        isDirectory: false,
        canOpenInEditor: false,
        event: plainLeftClick,
      }),
    ).toBe(false);

    for (const event of [
      { ...plainLeftClick, button: 1 },
      { ...plainLeftClick, shiftKey: true },
      { ...plainLeftClick, altKey: true },
      { ...plainLeftClick, ctrlKey: true },
      { ...plainLeftClick, metaKey: true },
    ]) {
      expect(
        shouldOpenLocalHtmlFileLinkInEditor({
          preference: "editor",
          path: "reports/summary.html",
          isDirectory: false,
          canOpenInEditor: true,
          event,
        }),
      ).toBe(false);
    }
  });
});

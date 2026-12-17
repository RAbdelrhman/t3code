import type { EnvironmentId, LocalHtmlFileLinkTarget } from "@t3tools/contracts";
import { splitFilePathPosition } from "@t3tools/shared/fileLinks";
import { type M, msg } from "gt-react";

import type { MarkdownFileLinkMeta } from "../../markdown-links";
import type { RemoteOpenMode } from "../../remoteOpen";

export function canUseMarkdownFileShellActions(
  environmentId: EnvironmentId | null,
  remoteOpenMode: RemoteOpenMode,
  isRemoteOpenResolved: boolean,
): boolean {
  return environmentId !== null && isRemoteOpenResolved && remoteOpenMode === "local-exec";
}

export function hasMarkdownFilePrimaryAction(input: {
  canOpenInEditor: boolean;
  canOpenInBrowser: boolean;
  canOpenInPanel: boolean;
  canOpenMedia?: boolean;
}): boolean {
  return (
    input.canOpenInEditor ||
    input.canOpenInBrowser ||
    input.canOpenInPanel ||
    input.canOpenMedia === true
  );
}

export function markdownFileCopyMenuItems(
  {
    targetPath,
    workspaceRelativePath,
  }: Pick<MarkdownFileLinkMeta, "targetPath" | "workspaceRelativePath">,
  m: M,
) {
  const items = [
    {
      id: "copy-full",
      label: m(msg("Copy full path")),
      value: targetPath,
      title: m(msg("Full path")),
    },
  ];
  if (workspaceRelativePath !== null) {
    const position = targetPath.slice(splitFilePathPosition(targetPath).path.length);
    items.unshift({
      id: "copy-relative",
      label: m(msg("Copy relative path")),
      value: `${workspaceRelativePath}${position}`,
      title: m(msg("Relative path")),
    });
  }
  return items;
}

export function shouldUseMarkdownFileBrowserPrimaryAction(input: {
  canOpenInEditor: boolean;
  canOpenInBrowser: boolean;
  canOpenInPanel: boolean;
}): boolean {
  return input.canOpenInBrowser && !input.canOpenInEditor && !input.canOpenInPanel;
}

const LOCAL_HTML_FILE_PATH_PATTERN = /(?:^|[\\/])[^\\/]+\.html?$/i;
const TRAILING_LINE_HASH_PATTERN = /#L\d+(?:C\d+)?(?:-L?\d+(?:C\d+)?)?$/i;

export function isLocalHtmlFilePath(path: string): boolean {
  const normalizedPath = splitFilePathPosition(
    path.trim().replace(TRAILING_LINE_HASH_PATTERN, ""),
  ).path;
  if (normalizedPath.length === 0 || /[\\/]$/.test(normalizedPath)) {
    return false;
  }
  return LOCAL_HTML_FILE_PATH_PATTERN.test(normalizedPath);
}

export function shouldOpenLocalHtmlFileLinkInEditor(input: {
  readonly preference: LocalHtmlFileLinkTarget;
  readonly path: string;
  readonly isDirectory: boolean;
  readonly canOpenInEditor: boolean;
  readonly event: Pick<MouseEvent, "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">;
}): boolean {
  return (
    input.preference === "editor" &&
    input.canOpenInEditor &&
    !input.isDirectory &&
    input.event.button === 0 &&
    !input.event.metaKey &&
    !input.event.ctrlKey &&
    !input.event.shiftKey &&
    !input.event.altKey &&
    isLocalHtmlFilePath(input.path)
  );
}

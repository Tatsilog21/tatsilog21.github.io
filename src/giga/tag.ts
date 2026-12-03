/* The click-to-select bridge. In the builder's preview every host element
   carries data-giga="<path>:<line>:<col>", so a click maps back to the line
   that wrote it. Published sites use React's own runtime and carry no tags. */

export const SOURCE_ATTRIBUTE = "data-giga";

export type JsxSource = {
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
};

// The bundler reports "<namespace>:src/pages/Home.tsx"; the builder works in
// site paths, so the namespace and any leading slash are trimmed.
const NAMESPACE_PREFIX = /^[a-z][a-z0-9-]*:/i;
const LEADING_SLASHES = /^\/+/;

export function sourcePath(fileName: string): string {
  return fileName.replace(NAMESPACE_PREFIX, "").replace(LEADING_SLASHES, "");
}

// Only DOM elements are tagged: a component is not a location, and the
// elements it renders carry tags of their own.
export function tagProps(
  type: unknown,
  props: Record<string, unknown>,
  source: JsxSource | undefined,
): Record<string, unknown> {
  if (typeof type !== "string" || !source?.fileName) return props;
  if (SOURCE_ATTRIBUTE in props) return props;
  const location = `${sourcePath(source.fileName)}:${source.lineNumber ?? 0}:${source.columnNumber ?? 0}`;
  return { ...props, [SOURCE_ATTRIBUTE]: location };
}

import type { ElementType, Key, ReactElement } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { tagProps } from "./tag";
import type { JsxSource } from "./tag";

export { Fragment };

/* The preview's JSX factory. The bundler compiles with `jsxDev`, so every
   element arrives with its source location; the tag is added and the element
   is built with React's production runtime (the preview's vendor React is the
   production build, whose own jsxDEV does not exist). */
export function jsxDEV(
  type: ElementType,
  props: Record<string, unknown>,
  key: Key | undefined,
  isStaticChildren: boolean,
  source?: JsxSource,
): ReactElement {
  const create = isStaticChildren ? jsxs : jsx;
  return create(type, tagProps(type, props, source), key);
}

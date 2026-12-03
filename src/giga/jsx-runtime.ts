// React's runtime, untouched. It exists so `jsxImportSource: "@/giga"`
// resolves in every mode; only the dev runtime adds source tags.
export { Fragment, jsx, jsxs } from "react/jsx-runtime";

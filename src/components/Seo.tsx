import { useEffect } from "react";

type SeoProps = {
  /** The page title shown in the browser tab and search results. */
  title: string;
  /** One or two sentences describing the page, 50 to 160 characters. */
  description: string;
};

function setMeta(attribute: "name" | "property", key: string, value: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", value);
}

/* Per-page title and description. Every page renders one. The crawler-visible
   copy is also prerendered into index.html at publish time. */
export function Seo({ title, description }: SeoProps) {
  useEffect(() => {
    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
  }, [title, description]);
  return null;
}

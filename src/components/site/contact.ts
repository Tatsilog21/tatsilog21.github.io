import { MAILTO_SKIPPED_TYPES } from "./constants";

/** One answer a visitor gave, under the label they saw. */
export type FormAnswer = { label: string; value: string };

/**
 * A `mailto:` link that opens the visitor's email app with the request filled
 * in: the subject, and one "Label: value" line per answer.
 */
export function mailtoHref(input: {
  to: string;
  subject: string;
  answers?: readonly FormAnswer[];
}): string {
  const body = (input.answers ?? [])
    .map((answer) => `${answer.label}: ${answer.value}`)
    .join("\n");
  const query = [`subject=${encodeURIComponent(input.subject)}`];
  if (body.length > 0) query.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${input.to.trim()}?${query.join("&")}`;
}

/** A `tel:` link: the digits, and a leading + when the number has one. */
export function telHref(phone: string): string {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, "");
  return `tel:${trimmed.startsWith("+") ? "+" : ""}${digits}`;
}

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isField(element: Element): element is Field {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement
  );
}

/** The text of the field's label, else its aria-label, else its name. */
function labelOf(field: Field): string {
  const label = field.labels?.[0]?.textContent?.replace(/\s+/g, " ").trim();
  if (label) return label;
  return field.getAttribute("aria-label")?.trim() || field.name;
}

/**
 * What the visitor filled in, in form order: every named field with a value,
 * under its label. Unticked boxes and buttons are left out.
 */
export function formAnswers(form: HTMLFormElement): FormAnswer[] {
  const answers: FormAnswer[] = [];
  for (const element of Array.from(form.elements)) {
    if (!isField(element) || element.name.length === 0) continue;
    if (element instanceof HTMLInputElement) {
      if (MAILTO_SKIPPED_TYPES.includes(element.type)) continue;
      if (
        (element.type === "checkbox" || element.type === "radio") &&
        !element.checked
      )
        continue;
    }
    const value = element.value.trim();
    if (value.length === 0) continue;
    answers.push({ label: labelOf(element), value });
  }
  return answers;
}

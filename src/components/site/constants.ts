// Every tunable of the site kit (header, contact form, copyright line). The
// wording is English by default: pass the component's own prop to write it in
// the site's language.

// -- Header --

/** The accessible name of the phone menu button. */
export const HEADER_MENU_LABEL = "Open menu";
/** The menu sheet's title (read by screen readers, shown at the top of the sheet). */
export const HEADER_MENU_TITLE = "Menu";
/** The accessible name of the main navigation. */
export const HEADER_NAV_LABEL = "Main";
/** Where the header's logo links: the home page. */
export const HOME_PATH = "/";

// -- Contact form --

/** What a contact or booking form's submit does, said under its button. */
export function mailtoNote(input: { to: string }): string {
  return `Sending opens your email app with this request filled in, addressed to ${input.to}. Nothing is sent until you press send there.`;
}

/** Said once the visitor submitted: the truth, not a confirmation. */
export function mailtoOpenedNote(input: { to: string }): string {
  return `Your email app should have opened with your request. If it did not, write to ${input.to}.`;
}

/** Before a phone number under the form. */
export const MAILTO_CALL_PREFIX = "Or call";

/** A form field the email body leaves out: buttons and the fields the visitor cannot fill. */
export const MAILTO_SKIPPED_TYPES: readonly string[] = [
  "button",
  "submit",
  "reset",
  "file",
  "hidden",
  "image",
];

// The site kit: the parts every site needs and gets wrong by hand. Place
// these instead of writing your own: a header that folds into a menu on a
// phone, a contact or booking form that really reaches the business, and a
// copyright line that is never a year behind.
export { Copyright } from "./copyright";
export type { CopyrightProps } from "./copyright";
export { formAnswers, mailtoHref, telHref } from "./contact";
export type { FormAnswer } from "./contact";
export { MailtoForm } from "./mailto-form";
export type { MailtoFormProps } from "./mailto-form";
export { SiteHeader } from "./site-header";
export type { SiteHeaderProps, SiteNavLink } from "./site-header";

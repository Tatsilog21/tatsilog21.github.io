import { useId, useState } from "react";
import type { ComponentProps, FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MAILTO_CALL_PREFIX, mailtoNote, mailtoOpenedNote } from "./constants";
import { formAnswers, mailtoHref, telHref } from "./contact";

export type MailtoFormProps = Omit<
  ComponentProps<"form">,
  "action" | "method" | "onSubmit"
> & {
  /** The business's address: where the request goes. */
  to: string;
  /** The email's subject ("Table for Friday"). */
  subject: string;
  /** Says what happens: "Request a table by email", not "Submit". */
  submitLabel: string;
  /** A phone number offered under the button, as a tap-to-call link. */
  phone?: string;
  /** Overrides the line under the button (write it in the site's language). */
  note?: ReactNode;
  /** Overrides the line shown once the email app was asked to open. */
  openedNote?: ReactNode;
  /** Before the phone number ("Or call"). */
  callPrefix?: string;
  buttonClassName?: string;
};

/**
 * A contact or booking form for a site with no backend. Its fields are the
 * children (each a labelled Input, Textarea or select with a `name`). The
 * browser validates them (`required`, `type="email"`); on submit the form
 * opens the visitor's email app with a message to `to`, the subject, and one
 * "Label: value" line per answer. The line under the button says so, and
 * after a submit the form says the email app should have opened — never that
 * a request was received, because nothing was.
 */
export function MailtoForm({
  to,
  subject,
  submitLabel,
  phone,
  note,
  openedNote,
  callPrefix = MAILTO_CALL_PREFIX,
  className,
  buttonClassName,
  children,
  ...props
}: MailtoFormProps) {
  const [opened, setOpened] = useState(false);
  const noteId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const href = mailtoHref({
      to,
      subject,
      answers: formAnswers(event.currentTarget),
    });
    window.location.assign(href);
    setOpened(true);
  }

  return (
    <form
      data-site="mailto-form"
      className={cn("grid gap-4", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      {children}
      <div className="grid gap-2">
        <Button
          type="submit"
          className={buttonClassName}
          aria-describedby={noteId}
        >
          {submitLabel}
        </Button>
        <p id={noteId} className="text-sm text-muted-foreground">
          {note ?? mailtoNote({ to })}
          {phone ? (
            <>
              {" "}
              {callPrefix}{" "}
              <a className="underline" href={telHref(phone)}>
                {phone}
              </a>
              .
            </>
          ) : null}
        </p>
        {opened ? (
          <p role="status" className="text-sm">
            {openedNote ?? mailtoOpenedNote({ to })}
          </p>
        ) : null}
      </div>
    </form>
  );
}

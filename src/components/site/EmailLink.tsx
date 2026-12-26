import { useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import type { Email } from '../../content/emails';
import { profile } from '../../content/profile';

const query = (values: Record<string, string>) =>
  Object.entries(values)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

/**
 * Opens a started email. Phones go straight to their mail app. Many computers have none set up,
 * where a plain mail link does nothing, so there the visitor picks where to write.
 */
export function EmailLink({ email, className, children }: { email: Email; className: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [isCopied, setIsCopied] = useState(false);

  const to = profile.email;
  const { subject, body } = email;
  // Mail links need Windows line endings.
  const mailApp = `mailto:${to}?${query({ subject, body: body.replaceAll('\n', '\r\n') })}`;
  const places = [
    { label: 'Gmail', href: `https://mail.google.com/mail/?${query({ view: 'cm', fs: '1', to, su: subject, body })}` },
    { label: 'Outlook', href: `https://outlook.office.com/mail/deeplink/compose?${query({ to, subject, body })}` },
    { label: 'My mail app', href: mailApp },
  ];

  const choose = (event: MouseEvent) => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    event.preventDefault();
    setIsCopied(false);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const copy = () => navigator.clipboard.writeText(to).then(() => setIsCopied(true), () => {});

  return (
    <>
      <a href={mailApp} onClick={choose} className={className}>
        {children}
      </a>
      <dialog
        ref={dialog}
        aria-labelledby={title}
        // A click on the dimmed page around the box lands on the dialog itself.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl border border-line bg-panel text-left text-ink backdrop:bg-ground/80"
      >
        <div className="p-6 sm:p-8">
          <h2 id={title} className="text-heading">
            Where do you write email?
          </h2>
          <p className="mt-2 text-body font-normal text-ink-soft">The message is started for you. You only fill in the details.</p>
          <ul className="mt-6 grid gap-3">
            {places.map((place, index) => (
              <li key={place.label}>
                <a
                  href={place.href}
                  {...(index < 2 && { target: '_blank', rel: 'noreferrer' })}
                  onClick={close}
                  className="button w-full justify-center border border-line-strong text-body hover:border-ink hover:bg-raised"
                >
                  {place.label}
                  {index < 2 && <span className="sr-only">, opens in a new tab</span>}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-line pt-4 text-body font-normal">
            <p className="wrap-anywhere">{to}</p>
            <div className="mt-1 flex justify-between gap-4">
              <button type="button" onClick={copy} className="link min-h-11 cursor-pointer">
                <span aria-live="polite">{isCopied ? 'Address copied' : 'Copy the address'}</span>
              </button>
              <button type="button" onClick={close} className="link min-h-11 cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

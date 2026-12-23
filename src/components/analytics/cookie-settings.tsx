"use client";

/** Footer item to change the cookie choice. Hidden unless advertising measurement is on. */
export function CookieSettings({ className }: { className?: string }) {
  return (
    <li data-cookie-settings hidden>
      <button type="button" className={className} onClick={() => window.pxsConsent?.reopen()}>Cookie settings</button>
    </li>
  );
}

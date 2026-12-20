"use client";

import { useEffect, useState } from "react";

import { todayISO } from "@/lib/cards";
import { sanitizeBirthdateISO } from "@/lib/birthdate";

/**
 * Native date input that reports a birthday the moment it is complete.
 * No submit button: the answer appears as soon as the date is valid.
 */
export function BirthdayField({
  id,
  ready,
  label,
  value,
  onValid,
  onClear,
  hint,
  autoFocus,
}: {
  id: string;
  ready: boolean;
  label: string;
  value: string;
  onValid: (iso: string) => void;
  onClear?: () => void;
  hint?: string;
  autoFocus?: boolean;
}) {
  const [draft, setDraft] = useState(value);

  // Keep in step when the shared birthday changes elsewhere on the page.
  useEffect(() => setDraft(old => value || (old && (!sanitizeBirthdateISO(old) || old > todayISO()) ? old : "")), [value]);

  return (
    <div className="bp-field">
      <label htmlFor={id} className="bp-label">
        {label}
      </label>
      <input
        id={id}
        type="date"
        disabled={!ready}
        aria-busy={!ready}
        className="bp-input"
        value={draft}
        min="1900-01-01"
        max={todayISO()}
        autoComplete="bday"
        autoFocus={autoFocus}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(e) => {
          setDraft(e.target.value);
          const iso = sanitizeBirthdateISO(e.target.value);
          if (iso && iso <= todayISO()) onValid(iso);
          else onClear?.();
        }}
      />
      <noscript><a href="/born-on/">Look up a birthday by month and day</a></noscript>
      {onClear && draft ? <button type="button" className="bp-clear-date" onClick={() => { setDraft(""); onClear(); }}>Clear birthday</button> : null}
      {draft && (!sanitizeBirthdateISO(draft) || draft > todayISO()) ? (
        <p role="alert" className="bp-hint bp-red">Choose a birthday from 1900 through today.</p>
      ) : null}
      {hint ? (
        <p id={`${id}-hint`} className="bp-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { CODE_LENGTH, cleanCode, toCodeChars } from "../GuestJoin/guestCode";

const SAMPLE_CODE = "7XK2QD";

/** The ticket's code, which can be typed over. A real one leads to the guest view of that trip. */
export function TicketCode() {
  const [chars, setChars] = useState(() => toCodeChars(SAMPLE_CODE));
  const tiles = useRef<(HTMLInputElement | null)[]>([]);
  const code = chars.join("");
  const missing = CODE_LENGTH - code.length;

  const type = (index: number, value: string) => {
    const char = cleanCode(value).slice(-1);
    setChars((current) => current.map((old, i) => (i === index ? char : old)));
    if (char) tiles.current[index + 1]?.focus();
  };

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !chars[index]) tiles.current[index - 1]?.focus();
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = cleanCode(event.clipboardData.getData("text")).slice(0, CODE_LENGTH);
    if (!pasted) return;
    event.preventDefault();
    setChars(toCodeChars(pasted));
    tiles.current[Math.min(pasted.length, CODE_LENGTH - 1)]?.focus();
  };

  return (
    <>
      <div className='tiles'>
        {chars.map((char, index) => (
          <input
            key={index}
            ref={(el) => {
              tiles.current[index] = el;
            }}
            value={char}
            autoComplete='off'
            autoCapitalize='characters'
            aria-label={`Code character ${index + 1}`}
            onFocus={(event) => event.target.select()}
            onChange={(event) => type(index, event.target.value)}
            onKeyDown={(event) => onKeyDown(index, event)}
            onPaste={onPaste}
          />
        ))}
      </div>
      <p aria-live='polite'>
        {code === SAMPLE_CODE ? (
          "Try it: type over the code."
        ) : missing ? (
          `${missing} more to go.`
        ) : (
          <Link className='found' href={`/guest/join?code=${code}`} prefetch={false}>
            Look at the trip
          </Link>
        )}
      </p>
    </>
  );
}

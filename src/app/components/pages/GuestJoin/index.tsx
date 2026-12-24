"use client";

import Link from "next/link";
import { SoloPage } from "../../shared/AppShell/SoloPage";
import { Btn } from "../../shared/Kit/Button";
import { CodeField } from "../../shared/Kit/CodeField";
import { Field, FieldError } from "../../shared/Kit/Field";
import { useGuestJoin } from "./useGuestJoin";

/** Someone without an account types a group code, then a name, and gets a read-only look. */
const GuestJoin = () => {
  const guest = useGuestJoin();

  return (
    <SoloPage back={{ href: "/", crumb: "Guest access" }}>
      <div className='joinp'>
        {guest.found ? (
          <form key='name' className='tkt' onSubmit={guest.join} noValidate>
            <h1 className='big md'>{guest.found.groupName}</h1>
            <p>Found it. You can look around, not edit.</p>
            <Field
              label='What should we call you?'
              placeholder='Your name'
              autoComplete='given-name'
              autoFocus
              value={guest.name}
              onChange={(event) => guest.changeName(event.target.value)}
            />
            <FieldError message={guest.error} />
            <Btn type='submit' tone='navy'>
              Join as guest
            </Btn>
            <button type='button' className='lnk' onClick={guest.startOver}>
              Use another code
            </button>
          </form>
        ) : (
          <form key='code' className='tkt' onSubmit={guest.lookUp} noValidate>
            <h1 className='big md'>Got a code? You&apos;re in.</h1>
            <p>No account needed. You get a read-only look at the trip.</p>
            <CodeField value={guest.code} onChange={guest.changeCode} />
            <FieldError message={guest.error} />
            <Btn type='submit' tone='navy' disabled={guest.loading}>
              {guest.loading ? "Looking…" : "Look at the trip"}
            </Btn>
            <small>
              Guests see the schedule and what&apos;s owed. Emails and payment details stay hidden. Want to edit things?{" "}
              <Link href='/register'>Start free</Link> or <Link href='/login'>log in</Link>.
            </small>
          </form>
        )}
      </div>
    </SoloPage>
  );
};

export default GuestJoin;

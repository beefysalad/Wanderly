"use client";

import { motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AuthItem, FormError, SUBMIT_BUTTON } from "../../shared/AuthForm/AuthParts";
import { EASE, useRevealDistance } from "../../shared/Site/motion";
import { CodeInput } from "./components/CodeInput";
import { GuestNameForm } from "./components/GuestNameForm";
import { useGuestJoin } from "./useGuestJoin";

const GuestJoin = () => {
  const guest = useGuestJoin();
  const distance = useRevealDistance(18);

  return (
    <main className='relative flex min-h-screen flex-col items-center justify-center bg-[#020617] px-[clamp(20px,4vw,48px)] py-[clamp(32px,6vw,72px)] font-[family-name:var(--font-geist-sans)] leading-[normal] text-[#f8fafc]'>
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 z-0 [background-image:linear-gradient(rgba(148,163,184,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.05)_1px,transparent_1px)] [background-size:72px_72px] [-webkit-mask-image:radial-gradient(ellipse_70%_55%_at_50%_35%,#000_10%,transparent_70%)] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_35%,#000_10%,transparent_70%)]'
      />

      <AuthItem index={0} start={0.18} className='relative z-[1] mb-[clamp(28px,4vw,42px)]'>
        <Link href='/' className='flex items-center gap-[10px] text-inherit'>
          <Image src='/wanderly.png' alt='Wanderly' width={34} height={34} className='size-[34px] object-contain' />
          <span className='text-xl font-extrabold tracking-[-.02em] text-[#f8fafc]'>Wanderly</span>
        </Link>
      </AuthItem>

      <motion.div
        initial={{ opacity: 0, y: distance + 14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, ease: EASE }}
        className='relative z-[1] box-border w-full max-w-[520px] rounded-[22px] border border-white/[.08] bg-[rgba(15,23,42,.6)] p-[clamp(26px,3.5vw,40px)] text-center shadow-[0_50px_100px_-50px_rgba(0,0,0,.9)]'
      >
        <AuthItem index={1} start={0.18}>
          <div className='mb-5 inline-flex items-center gap-2 rounded-full border border-[rgba(251,191,36,.28)] bg-[rgba(251,191,36,.06)] px-[14px] py-[6px] font-mono text-[10px] uppercase tracking-[.16em] text-[#fcd34d]'>
            Guest mode
          </div>
        </AuthItem>
        <AuthItem index={2} start={0.18}>
          <h1 className='mb-[10px] text-[clamp(26px,3.2vw,36px)] font-extrabold tracking-[-.03em]'>
            Got a code? You&apos;re in.
          </h1>
        </AuthItem>
        <AuthItem index={3} start={0.18}>
          <p className='mb-7 text-[15px] leading-[1.65] text-[#94a3b8]'>
            Enter the six characters someone sent you. No account, no password, nothing to install — just a read-only
            look at the trip.
          </p>
        </AuthItem>

        <AuthItem index={4} start={0.18}>
          <CodeInput
            chars={guest.chars}
            boxes={guest.boxes}
            shake={guest.shake}
            onChange={guest.onChange}
            onKeyDown={guest.onKeyDown}
            onPaste={guest.onPaste}
          />
        </AuthItem>

        {guest.error ? (
          <div className='mb-4'>
            <FormError>{guest.error}</FormError>
          </div>
        ) : null}

        {guest.found ? (
          <GuestNameForm
            groupName={guest.found.groupName}
            name={guest.name}
            onNameChange={guest.changeName}
            onSubmit={guest.join}
          />
        ) : (
          <AuthItem index={5} start={0.18}>
            <button
              type='button'
              onClick={() => guest.lookUp()}
              disabled={guest.loading}
              className={SUBMIT_BUTTON.replace("mt-[6px] ", "")}
            >
              {guest.loading ? (
                <>
                  <Loader2 className='size-[17px] animate-spin' /> Looking…
                </>
              ) : (
                <>
                  Look at the trip <ArrowRight className='size-[17px]' />
                </>
              )}
            </button>
          </AuthItem>
        )}

        <AuthItem
          index={6}
          start={0.18}
          className='mt-6 flex flex-wrap justify-between gap-[10px] border-t border-white/[.07] pt-5 text-sm text-[#94a3b8]'
        >
          <span>
            Want to edit things?{" "}
            <Link href='/register' className='font-semibold text-[#fbbf24] hover:text-[#fcd34d]'>
              Start free
            </Link>
          </span>
          <Link href='/login' className='text-[#94a3b8]'>
            Login
          </Link>
        </AuthItem>
      </motion.div>

      <AuthItem index={7} start={0.18} className='relative z-[1] mt-[26px] max-w-[420px] text-center'>
        <p className='text-xs leading-[1.6] text-[#475569]'>
          Guests can see the schedule and what&apos;s owed. Emails and payment details stay hidden.
        </p>
      </AuthItem>
    </main>
  );
};

export default GuestJoin;

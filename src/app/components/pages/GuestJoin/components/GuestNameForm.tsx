import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import type { FormEvent } from "react";
import { FIELD_LABEL, INPUT, SUBMIT_BUTTON } from "../../../shared/AuthForm/AuthParts";
import { EASE } from "../../../shared/Site/motion";

interface GuestNameFormProps {
  groupName: string;
  name: string;
  onNameChange: (name: string) => void;
  onSubmit: (event: FormEvent) => void;
}

/** Shown once the code matches a trip: asks what to call the guest. */
export function GuestNameForm({ groupName, name, onNameChange, onSubmit }: GuestNameFormProps) {
  return (
    <motion.form
      onSubmit={onSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      className='flex flex-col gap-4 text-left'
    >
      <div className='rounded-2xl border border-[rgba(52,211,153,.28)] bg-[rgba(52,211,153,.07)] p-[18px]'>
        <div className='mb-3 flex items-center gap-[10px]'>
          <Check className='size-4 text-[#34d399]' />
          <span className='text-[13px] font-semibold text-[#34d399]'>Trip found — read-only</span>
        </div>
        <p className='text-lg font-extrabold'>{groupName}</p>
      </div>
      <label className='flex flex-col gap-[7px]'>
        <span className={FIELD_LABEL}>What should we call you?</span>
        <input
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          type='text'
          autoComplete='given-name'
          placeholder='Your name (e.g. John)'
          className={INPUT}
        />
      </label>
      <button type='submit' className={SUBMIT_BUTTON.replace("mt-[6px] ", "")}>
        Join as guest <ArrowRight className='size-[17px]' />
      </button>
    </motion.form>
  );
}

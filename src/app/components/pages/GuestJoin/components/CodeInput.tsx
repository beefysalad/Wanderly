import { motion, type LegacyAnimationControls } from "framer-motion";
import type { ChangeEvent, ClipboardEvent, KeyboardEvent, RefObject } from "react";
import { EASE } from "../../../shared/Site/motion";

interface CodeInputProps {
  chars: string[];
  boxes: RefObject<(HTMLInputElement | null)[]>;
  shake: LegacyAnimationControls;
  onChange: (index: number, event: ChangeEvent<HTMLInputElement>) => void;
  onKeyDown: (index: number, event: KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
}

/** One box per character of the group code. */
export function CodeInput({ chars, boxes, shake, onChange, onKeyDown, onPaste }: CodeInputProps) {
  return (
    <motion.div animate={shake} className='mb-[18px] flex justify-center gap-[clamp(6px,1.6vw,10px)] [perspective:600px]'>
      {chars.map((char, index) => (
        <motion.input
          key={index}
          ref={(el) => {
            boxes.current[index] = el;
          }}
          value={char}
          onChange={(event) => onChange(index, event)}
          onKeyDown={(event) => onKeyDown(index, event)}
          onPaste={onPaste}
          maxLength={2}
          autoCapitalize='characters'
          autoComplete='off'
          spellCheck={false}
          aria-label={`Code character ${index + 1}`}
          initial={{ opacity: 0, rotateX: -70 }}
          animate={{ opacity: 1, rotateX: 0 }}
          transition={{ duration: 0.5, delay: 0.35 + index * 0.06, ease: EASE }}
          className='box-content h-[clamp(50px,9vw,68px)] w-[clamp(40px,8vw,58px)] rounded-[13px] px-[2px] py-[1px] border border-white/[.12] bg-[rgba(2,6,23,.8)] text-center font-mono text-[clamp(20px,3.4vw,26px)] font-semibold uppercase text-[#fbbf24] transition-[border-color,box-shadow] duration-[180ms] focus:border-[rgba(251,191,36,.7)] focus:outline-none focus:shadow-[0_0_0_3px_rgba(251,191,36,.14)]'
        />
      ))}
    </motion.div>
  );
}

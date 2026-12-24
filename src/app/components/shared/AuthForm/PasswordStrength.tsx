import type { CSSProperties } from "react";
import { passwordStrength } from "./authSchema";

/** Three bars that fill as the password gets stronger. */
export function PasswordStrength({ password, style }: { password: string; style?: CSSProperties }) {
  return (
    <div className='str' data-score={passwordStrength(password)} aria-hidden='true' style={style}>
      <i />
      <i />
      <i />
    </div>
  );
}

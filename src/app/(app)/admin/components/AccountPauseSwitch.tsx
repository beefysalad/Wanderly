import { UserLock } from "lucide-react";
import { cssVars } from "@/src/app/components/shared/Kit/cssVars";
import { ACCOUNT_CHANGES_PAUSED } from "@/src/shared/accountPause";
import type { ConfigItem } from "../config/configHelpers";

interface AccountPauseSwitchProps {
  configs: ConfigItem[];
  savingKey: string | null;
  onUpdate: (key: string, value: unknown) => void;
}

/** Pauses new accounts and password changes while accounts are being moved. */
export function AccountPauseSwitch({ configs, savingKey, onUpdate }: AccountPauseSwitchProps) {
  const paused = configs.some(({ key, value }) => key === ACCOUNT_CHANGES_PAUSED && value === true);

  return (
    <div className='sec maint'>
      <div className='erow'>
        <span className='ci' style={cssVars({ c: "#3b82f6" })}>
          <UserLock className='ic' />
        </span>
        <span className='et'>
          <strong>Pause account changes</strong>
          <small>No new accounts or password changes while this is on. Everything else keeps working.</small>
        </span>
        <button
          type='button'
          className='sw'
          role='switch'
          aria-checked={paused}
          aria-label='Pause account changes'
          disabled={savingKey === ACCOUNT_CHANGES_PAUSED}
          onClick={() => onUpdate(ACCOUNT_CHANGES_PAUSED, !paused)}
        >
          <i />
        </button>
      </div>
    </div>
  );
}

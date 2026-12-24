import { useState } from "react";
import { Settings } from "lucide-react";
import { Field } from "@/src/app/components/shared/Kit/Field";
import { cssVars } from "@/src/app/components/shared/Kit/cssVars";
import { parseMaintenanceConfig, type ConfigItem } from "../config/configHelpers";

interface MaintenanceSwitchProps {
  configs: ConfigItem[];
  savingKey: string | null;
  onUpdate: (key: string, value: unknown) => void;
}

/** Turns the "back soon" page on and off, with how long it should take. */
export function MaintenanceSwitch({ configs, savingKey, onUpdate }: MaintenanceSwitchProps) {
  const { enabled, estimateDefault } = parseMaintenanceConfig(configs);
  const [estimate, setEstimate] = useState(estimateDefault);

  return (
    <div className='sec maint'>
      <div className='erow'>
        <span className='ci' style={cssVars({ c: "#f97316" })}>
          <Settings className='ic' />
        </span>
        <span className='et'>
          <strong>Maintenance mode</strong>
          <small>Visitors see a &quot;back soon&quot; page while this is on.</small>
        </span>
        <button
          type='button'
          className='sw'
          role='switch'
          aria-checked={enabled}
          aria-label='Maintenance mode'
          disabled={savingKey === "maintenance-mode"}
          onClick={() => onUpdate("maintenance-mode", { enabled: !enabled, estimate })}
        >
          <i />
        </button>
      </div>
      <Field
        label='How long it should take'
        placeholder='e.g. 30-60 Minutes'
        value={estimate}
        onChange={(event) => setEstimate(event.target.value)}
      />
    </div>
  );
}

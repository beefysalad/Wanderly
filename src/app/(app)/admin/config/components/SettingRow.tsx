import { format } from "date-fns";
import { useState } from "react";
import { Btn } from "@/src/app/components/shared/Kit/Button";
import { TextField } from "@/src/app/components/shared/Kit/Field";
import type { ConfigItem } from "../configHelpers";

interface SettingRowProps {
  config: ConfigItem;
  isSaving: boolean;
  onSave: (value: unknown) => void;
}

/** One setting's JSON, checked before it is saved. */
export function SettingRow({ config, isSaving, onSave }: SettingRowProps) {
  const [text, setText] = useState(() => JSON.stringify(config.value, null, 2));
  const [error, setError] = useState<string>();

  const save = () => {
    try {
      const value = JSON.parse(text);
      setError(undefined);
      onSave(value);
    } catch {
      setError("That isn't valid JSON.");
    }
  };

  return (
    <div className='change'>
      <TextField
        label={config.key}
        rows={6}
        spellCheck={false}
        error={error}
        hint={`Last changed ${format(new Date(config.updatedAt), "MMM d, h:mm a")}`}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <Btn small disabled={isSaving} onClick={save}>
        {isSaving ? "Saving…" : "Save"}
      </Btn>
    </div>
  );
}

import { useState } from "react";
import { Btn } from "@/src/app/components/shared/Kit/Button";
import { Field } from "@/src/app/components/shared/Kit/Field";

interface AddSettingProps {
  takenKeys: string[];
  onAdd: (key: string) => void;
}

/** Adds an empty setting. A key that exists is refused, since adding it would clear its value. */
export function AddSetting({ takenKeys, onAdd }: AddSettingProps) {
  const [key, setKey] = useState("");
  const [error, setError] = useState<string>();

  const add = () => {
    const name = key.trim();
    if (!name) return setError("Give the setting a name.");
    if (takenKeys.includes(name)) return setError("There's already a setting with that name.");
    setError(undefined);
    setKey("");
    onAdd(name);
  };

  return (
    <div className='change'>
      <Field
        label='New setting'
        placeholder='e.g. site-banner'
        error={error}
        value={key}
        onChange={(event) => setKey(event.target.value)}
      />
      <Btn small tone='line' onClick={add}>
        Add setting
      </Btn>
    </div>
  );
}

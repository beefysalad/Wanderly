import { Trash2 } from "lucide-react";
import { WHATS_NEW_ICON_MAP, type WhatsNewFeature } from "@/src/app/config/whats-new";
import { Btn } from "@/src/app/components/shared/Kit/Button";
import { Field, TextField } from "@/src/app/components/shared/Kit/Field";
import { OptionField } from "@/src/app/components/shared/Kit/pickers/OptionField";

const ICON_OPTIONS = Object.keys(WHATS_NEW_ICON_MAP).map((name) => ({ value: name, label: name }));

interface FeatureFieldsProps {
  number: number;
  feature: WhatsNewFeature;
  onChange: (field: keyof WhatsNewFeature, value: string) => void;
  onRemove: () => void;
}

/** One change in the announcement: headline, a sentence about it, and its icon. */
export function FeatureFields({ number, feature, onChange, onRemove }: FeatureFieldsProps) {
  return (
    <fieldset className='change'>
      <legend className='vh'>Change {number}</legend>
      <Field label='Headline' value={feature.title} onChange={(event) => onChange("title", event.target.value)} />
      <TextField
        label='What changed'
        rows={2}
        value={feature.description}
        onChange={(event) => onChange("description", event.target.value)}
      />
      <OptionField label='Icon' value={feature.icon} onChange={(icon) => onChange("icon", icon)} options={ICON_OPTIONS} />
      <Btn small tone='line' icon={Trash2} onClick={onRemove}>
        Remove
      </Btn>
    </fieldset>
  );
}

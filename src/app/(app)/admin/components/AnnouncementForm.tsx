import { useState } from "react";
import { Plus } from "lucide-react";
import WhatsNewModal from "@/src/app/components/shared/Modal/WhatsNewModal";
import { Btn } from "@/src/app/components/shared/Kit/Button";
import { Field, FieldError } from "@/src/app/components/shared/Kit/Field";
import { FeatureFields } from "./FeatureFields";
import { useWhatsNewConfig } from "../whats-new/useWhatsNewConfig";

/** The "What's new" announcement: its version, and one entry per change. Saving a new version shows it to everyone. */
export function AnnouncementForm() {
  const news = useWhatsNewConfig();
  const [previewing, setPreviewing] = useState(false);
  const off = news.loading || news.saving || !!news.error;

  return (
    <form
      className='roomy'
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void news.handleSave();
      }}
    >
      <Field
        label='Version'
        placeholder='e.g. v3.0'
        hint='People see the announcement once per version.'
        value={news.version}
        onChange={(event) => news.setVersion(event.target.value)}
      />
      {news.features.map((feature, index) => (
        <FeatureFields
          key={index}
          number={index + 1}
          feature={feature}
          onChange={(field, value) => news.updateFeature(index, field, value)}
          onRemove={() => news.removeFeature(index)}
        />
      ))}
      <button type='button' className='addrow' onClick={news.addFeature} disabled={off}>
        <Plus className='ic' />
        Add a change
      </button>
      <FieldError message={news.error} />
      <div className='row'>
        <Btn tone='line' onClick={() => setPreviewing(true)}>
          Preview
        </Btn>
        <Btn type='submit' disabled={off || !news.version.trim()}>
          {news.saving ? "Saving…" : "Save announcement"}
        </Btn>
      </div>
      <WhatsNewModal open={previewing} onClose={() => setPreviewing(false)} features={news.features} />
    </form>
  );
}

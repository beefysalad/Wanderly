"use client";

import { AppShell } from "@/src/app/components/shared/AppShell/AppShell";
import { Title } from "@/src/app/components/shared/Kit/Title";
import LoadingState from "@/src/app/components/shared/LoadingState";
import { AddSetting } from "./components/AddSetting";
import { SettingRow } from "./components/SettingRow";
import { useConfigList } from "./useConfigList";

/** Every stored setting as raw JSON. Maintenance mode has its own switch on the admin page. */
export default function ConfigPage() {
  const { loading, configs, savingKey, handleUpdateConfig } = useConfigList();
  const settings = configs.filter((config) => config.key !== "maintenance-mode");

  return (
    <AppShell back={{ href: "/admin", crumb: "Settings" }} bodyClass='form'>
      <Title>Settings</Title>
      <p className='lead'>Stored as JSON. A change is live as soon as you save it.</p>
      {loading ? (
        <LoadingState />
      ) : (
        <div className='roomy'>
          {settings.map((config) => (
            <SettingRow
              key={config.key}
              config={config}
              isSaving={savingKey === config.key}
              onSave={(value) => handleUpdateConfig(config.key, value)}
            />
          ))}
          {settings.length === 0 ? <p className='free'>No other settings yet.</p> : null}
          <AddSetting takenKeys={configs.map((config) => config.key)} onAdd={(key) => handleUpdateConfig(key, {})} />
        </div>
      )}
    </AppShell>
  );
}

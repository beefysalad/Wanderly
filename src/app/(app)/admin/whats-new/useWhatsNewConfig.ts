import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/src/lib/axios";
import { apiErrorMessage } from "@/src/lib/utils/apiErrorMessage";
import { logger } from "@/src/lib/logger";
import type { WhatsNewFeature } from "@/src/app/config/whats-new";
import { addFeature, removeFeature, updateFeature } from "./whatsNewFeatureOps";

/** Loads, edits and saves the "what's new" modal config (version + feature list) shown to users. */
export function useWhatsNewConfig() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState("");
  const [features, setFeatures] = useState<WhatsNewFeature[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await api.get("/config/whats-new");
        setVersion(res.data.version);
        setFeatures(res.data.features);
        setError("");
      } catch (err) {
        logger.error("Failed to load whats-new config", { error: err });
        setError("Couldn't load the current announcement, so saving is off. Reload to try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post("/config/whats-new", { version, features });
      toast.success("Announcement saved");
    } catch (err) {
      logger.error("Failed to save whats-new config", { error: err });
      toast.error(apiErrorMessage(err, "Failed to save the announcement"));
    } finally {
      setSaving(false);
    }
  };

  return {
    loading,
    saving,
    version,
    setVersion,
    features,
    error,
    handleSave,
    addFeature: () => setFeatures((prev) => addFeature(prev)),
    removeFeature: (index: number) => setFeatures((prev) => removeFeature(prev, index)),
    updateFeature: (index: number, field: keyof WhatsNewFeature, value: string) => setFeatures((prev) => updateFeature(prev, index, field, value)),
  };
}

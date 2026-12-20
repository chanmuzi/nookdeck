import { useId, useState } from "react";
import { Field, Input } from "@/components/ui/knowns/input";
import { Select } from "@/components/ui/knowns/select";
import { t, useLanguage } from "@/lib/i18n";
import { MEDIA_APP_SUGGESTIONS, type MediaArtwork, type MediaOptions } from "@/types";

const OTHER = "__other";

/**
 * The Now playing widget's own player: automatic (whichever app is playing) or one pinned app. Any name the agent reports can be
 * pinned (Chrome, VLC, YouTube Music…), so the list is a shortcut and "Other" takes a name typed by hand.
 * Album art: a spinning record (default), the same record standing still, or the square artwork uncropped.
 */
export function MediaOptionsForm({ value, onChange }: { value: MediaOptions | undefined; onChange: (next: MediaOptions | undefined) => void }) {
  useLanguage();
  const o = value ?? {};
  const uid = useId();
  const app = (o.app ?? "").trim();
  const known = MEDIA_APP_SUGGESTIONS.find((n) => n.toLowerCase() === app.toLowerCase());
  const [other, setOther] = useState(!known && !!app);
  const artwork: MediaArtwork = o.artwork ?? "disc";
  // one option changes, the other stays; defaults are left out so an untouched tile keeps no media options at all
  const update = (patch: MediaOptions) => {
    const next = { ...o, ...patch };
    const out: MediaOptions = {
      ...(next.app ? { app: next.app } : {}),
      ...(next.artwork && next.artwork !== "disc" ? { artwork: next.artwork } : {}),
    };
    onChange(Object.keys(out).length ? out : undefined);
  };
  const set = (next: string) => update({ app: next.trim() || undefined });
  const choose = (next: string) => {
    if (next === OTHER) {
      setOther(true);
      return;
    }
    setOther(false);
    set(next);
  };
  return (
    <div className="flex flex-col gap-2">
      <Field
        label={t("Player")}
        id={`${uid}-player`}
        hint={app ? t("Only this player: when another app is playing, the tile stays empty.") : t("Automatic: whichever app is playing.")}
      >
        <Select
          id={`${uid}-player`}
          value={other ? OTHER : (known ?? "")}
          onChange={(e) => choose(e.target.value)}
          options={[
            { value: "", label: t("Automatic") },
            ...MEDIA_APP_SUGGESTIONS.map((n) => ({ value: n, label: n === "Music" ? t("Apple Music") : n })),
            { value: OTHER, label: t("Other player…") },
          ]}
        />
      </Field>
      {other && (
        <Field label={t("Player name")} id={`${uid}-name`} hint={t("The name the tile shows, e.g. Chrome, VLC, YouTube Music.")}>
          <Input id={`${uid}-name`} value={app} onChange={(e) => set(e.target.value)} placeholder="Chrome" autoComplete="off" />
        </Field>
      )}
      <Field
        label={t("Album art")}
        id={`${uid}-artwork`}
        hint={artwork === "disc" ? t("A round record that turns while music plays.") : artwork === "still" ? t("A round record that stays still.") : t("The whole artwork, square, without turning.")}
      >
        <Select
          id={`${uid}-artwork`}
          value={artwork}
          onChange={(e) => update({ artwork: e.target.value as MediaArtwork })}
          options={[
            { value: "disc", label: t("Spinning record") },
            { value: "still", label: t("Still record") },
            { value: "square", label: t("Square cover") },
          ]}
        />
      </Field>
    </div>
  );
}

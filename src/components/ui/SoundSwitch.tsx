"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useSyncExternalStore } from "react";
import { sound } from "@/audio/sound";
import { messages } from "@/config/messages";
import type { Language } from "@/config/site";
import { HardwareButton } from "./Hardware";

export function SoundSwitch({ language }: { language: Language }) {
  const enabled = useSyncExternalStore(sound.subscribe, sound.getEnabled, sound.getDefault);
  const text = messages[language].sound;
  const Icon = enabled ? Volume2 : VolumeX;
  return (
    <HardwareButton data-sound-switch="" active={enabled} aria-pressed={enabled}
      aria-label={text.name} title={enabled ? text.off : text.on} onClick={sound.toggle}>
      <Icon aria-hidden="true" size={17} />
    </HardwareButton>
  );
}

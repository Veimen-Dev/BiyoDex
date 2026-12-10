"use client";

import { useEffect, useRef, useState } from "react";

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

function makeContext() {
  const BrowserAudioContext = window.AudioContext || (window as AudioWindow).webkitAudioContext;
  return BrowserAudioContext ? new BrowserAudioContext() : null;
}

function playUiSound(context: AudioContext, kind: "navigate" | "activate") {
  const now = context.currentTime;
  const notes = kind === "navigate" ? [520, 780] : [440, 620];
  notes.forEach((frequency, index) => {
    const start = now + index * 0.045;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.12, start + 0.055);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.035, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.095);
  });
}

export function SoundEffects() {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("biyodex-sound-effects");
    const initial = saved === "on";
    enabledRef.current = initial;
    const syncPreference = window.setTimeout(() => setEnabled(initial), 0);

    function handleClick(event: MouseEvent) {
      if (!enabledRef.current) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const control = target.closest<HTMLElement>("a, button, [role='button'], [role='switch']");
      if (!control || control.hasAttribute("disabled") || control.dataset.sound === "off") return;
      const context = contextRef.current ?? (contextRef.current = makeContext());
      if (!context) return;
      if (context.state === "suspended") void context.resume();
      playUiSound(context, control instanceof HTMLAnchorElement ? "navigate" : "activate");
    }

    document.addEventListener("click", handleClick);
    return () => {
      window.clearTimeout(syncPreference);
      document.removeEventListener("click", handleClick);
    };
  }, []);

  function toggle() {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    window.localStorage.setItem("biyodex-sound-effects", next ? "on" : "off");
  }

  return <button className="sound-toggle" type="button" onClick={toggle} aria-label={`Turn interface sounds ${enabled ? "off" : "on"}`} aria-pressed={enabled}>
    <span aria-hidden="true">{enabled ? "◖))" : "◖×"}</span><small>SFX {enabled ? "ON" : "OFF"}</small>
  </button>;
}

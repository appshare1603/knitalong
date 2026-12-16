"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && navigator.standalone === true);
}

function subscribeToDisplayMode(onChange: () => void) {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export default function InstallButton() {
  const prompt = useRef<InstallPromptEvent | null>(null);
  const [instructions, setInstructions] = useState<"ios" | "android" | "other" | null>(null);
  const [installed, setInstalled] = useState(false);
  const standalone = useSyncExternalStore(subscribeToDisplayMode, isStandalone, () => false);

  useEffect(() => {
    function onBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      prompt.current = event as InstallPromptEvent;
    }

    function onInstalled() {
      prompt.current = null;
      setInstalled(true);
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    const pendingPrompt = prompt.current;
    if (pendingPrompt) {
      prompt.current = null;
      try {
        await pendingPrompt.prompt();
        await pendingPrompt.userChoice;
        return;
      } catch (error) {
        console.error("Der Installationsdialog konnte nicht geöffnet werden:", error);
      }
    }

    const agent = navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(agent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setInstructions(isIOS ? "ios" : /Android/i.test(agent) ? "android" : "other");
  }

  if (standalone || installed) return null;

  return (
    <div className="install-area">
      <button className="install-button" type="button" onClick={() => void install()} aria-expanded={instructions !== null} aria-controls="install-instructions">
        Auf dem Homebildschirm speichern
      </button>
      {instructions && (
        <div className="install-instructions" id="install-instructions" role="status">
          {instructions === "ios" && <p>Öffne diese Seite in Safari. Tippe auf <strong>Teilen</strong> und dann auf <strong>Zum Home-Bildschirm</strong>. Bestätige mit <strong>Hinzufügen</strong>.</p>}
          {instructions === "android" && <p>Öffne das Browsermenü (⋮) und wähle <strong>Zum Startbildschirm hinzufügen</strong> oder <strong>App installieren</strong>.</p>}
          {instructions === "other" && <p>Auf dem Smartphone kannst du KnitAlong über das Teilen-Menü in Safari (iPhone/iPad) oder das Browsermenü (Android) zum Homebildschirm hinzufügen.</p>}
          <button type="button" className="text-button" onClick={() => setInstructions(null)}>Schließen</button>
        </div>
      )}
    </div>
  );
}

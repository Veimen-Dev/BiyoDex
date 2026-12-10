"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => { const enabled = localStorage.getItem("biyodex-theme") === "light"; setLight(enabled); document.documentElement.dataset.theme = enabled ? "light" : "dark"; }, 0); return () => window.clearTimeout(timer); }, []);
  function toggle() { const enabled = !light; setLight(enabled); document.documentElement.dataset.theme = enabled ? "light" : "dark"; localStorage.setItem("biyodex-theme", enabled ? "light" : "dark"); }
  return <button className="theme-toggle" type="button" onClick={toggle} aria-label={`Switch to ${light ? "dark" : "light"} mode`} aria-pressed={light}><span aria-hidden="true">{light ? "☾" : "☼"}</span><small>{light ? "LIGHT" : "DARK"}</small></button>;
}

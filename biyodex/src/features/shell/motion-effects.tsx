"use client";

import { useEffect } from "react";

const revealTargets = [
  "#main-content .module-page > *",
  "#main-content .command-page > *",
  "#main-content .module-card",
  "#main-content .herb-card",
  "#main-content .profile-field",
  "#main-content .regional-map-frame",
  "#main-content .regional-map-panel-heading",
  "#main-content .regional-plant-card",
  "#main-content .admin-record-card",
];

export function MotionEffects() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("motion-visible");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -28px 0px" });

    const observeTargets = () => {
      const targets = document.querySelectorAll<HTMLElement>(revealTargets.join(","));
      targets.forEach((element, index) => {
        if (element.classList.contains("motion-item")) return;
        element.classList.add("motion-item");
        element.style.setProperty("--motion-delay", `${Math.min(index % 8, 7) * 55}ms`);
        observer.observe(element);
      });
    };

    document.documentElement.classList.add("motion-enabled");
    observeTargets();
    const mutations = new MutationObserver(observeTargets);
    const main = document.getElementById("main-content");
    if (main) mutations.observe(main, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      document.documentElement.classList.remove("motion-enabled");
    };
  }, []);

  return null;
}

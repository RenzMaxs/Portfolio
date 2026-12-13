import { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";

function subscribeTheme(notify) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}
const readTheme = () => document.documentElement.dataset.theme || "dark";
export const useTheme = () => useSyncExternalStore(subscribeTheme, readTheme);

export function mount(id, component) {
  createRoot(document.getElementById(id)).render(component);
}

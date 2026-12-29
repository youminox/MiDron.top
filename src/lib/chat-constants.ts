export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/midron-chat";

export const OPEN_CHAT_EVENT = "midron-open-chat";
export const COMPARATOR_PRESET_EVENT = "midron-comparator-preset";

export function openChatWithPrompt(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToComparator(preset?: { weightFilter?: string; budgetFilter?: string; droneId?: string }) {
  if (typeof window === "undefined") return;
  if (preset) {
    window.dispatchEvent(new CustomEvent(COMPARATOR_PRESET_EVENT, { detail: preset }));
  }
  const el = document.getElementById("comparador");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/comparador-drones/";
  }
}

import { h } from "./dom.js";
import { openSheet, closeSheet } from "./sheet.js";
import { CATEGORIES } from "../core/models.js";
import { PROVIDERS } from "../ai/providers.js";

export function openSettings(app) {
  const s = app.state; const close = closeSheet;
  const cats = new Set(s.user?.preferredCategories || []);
  const cfg = s.settings;
  const provider = h("select", Object.values(PROVIDERS).map((p) => h("option", { value: p.id, selected: p.id === cfg.provider }, p.label)));
  const model = h("input", { placeholder: "Model (blank = default)", value: cfg.model });
  const url = h("input", { placeholder: "Base URL (optional, e.g. proxy or Ollama)", value: cfg.baseUrl });
  const key = h("input", { type: "password", placeholder: "API key (stored in this browser only)", value: cfg.apiKey, autocomplete: "off" });
  const levelSel = h("select", [["", "Keep placement results"], [1, "Beginner"], [2, "Intermediate"], [3, "Advanced"]].map(([v, t]) => h("option", { value: v }, t)));
  const size = h("select", [1, 2, 3].map((n) => h("option", { value: n, selected: n === (s.user?.preferences.sessionSize || 3) }, `${n} topic${n > 1 ? "s" : ""} per day`)));
  openSheet(h(".sheet-body",
    h("h2.title", "Settings"),
    s.user && [h("h4", "Your level"), h("p.muted", `Placed as ${s.user.level?.name || "Beginner"}. Adjust if it feels too easy or too hard.`), levelSel,
      h("h4", "Interests"), h(".chips", Object.entries(CATEGORIES).map(([id, c]) => h("button.chip.big", { class: cats.has(id) ? "sel" : "", style: { "--c": c.color },
      onclick: (e) => { cats.has(id) ? cats.delete(id) : cats.add(id); e.currentTarget.classList.toggle("sel"); } }, c.label))), h("h4", "Session size"), size],
    h("h4", "Lesson writer"), h("p.muted", "Offline uses the built-in lessons. Pick an LLM to have it rewrite each day's session with your learning history in the prompt."),
    provider, model, url, key,
    h("button.btn.primary", { onclick: () => {
      app.setSettings({ provider: provider.value, model: model.value.trim(), baseUrl: url.value.trim(), apiKey: key.value.trim() });
      if (s.user && levelSel.value) app.setLevel(Number(levelSel.value));
      if (s.user) app.setPreferences({ categories: [...cats], sessionSize: Number(size.value) }); close(); } }, "Save"),
    h("h4", "Developer"), h(".row.wrap",
      h("button.btn", { onclick: () => { app.advanceDay(); close(); } }, "Simulate next day"),
      h("button.btn", { onclick: () => { const a = h("a", { href: "data:application/json," + encodeURIComponent(app.store.export()), download: "atomic-learning.json" }); a.click(); } }, "Export data"),
      h("button.btn.danger", { onclick: () => { if (confirm("Erase all progress?")) { app.reset(); close(); } } }, "Reset"))));
}

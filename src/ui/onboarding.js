// First-run flow: welcome -> profile (name + interests) -> placement quiz -> result.
import { h, mount } from "./dom.js";
import { CATEGORIES } from "../core/models.js";
import { startPlacement, currentQuestion, answer, isDone, buildLevel, defaultLevel, LEVEL_NAMES } from "../core/placement.js";

const STEPS = ["welcome", "profile", "quiz", "result"];
const flow = { step: "welcome", name: "", picked: new Set(), placement: null, level: null, intro: true };
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

export function renderOnboarding(root, app) {
  const go = (step) => { flow.step = step; draw(); root.scrollTo?.(0, 0); };
  const draw = () => {
    const dots = h(".dots", STEPS.map((s, i) => h("i", { class: STEPS.indexOf(flow.step) >= i ? "on" : "" })));
    const body = { welcome, profile, quiz, result }[flow.step](go, app, draw);
    mount(root, h(".onb", dots, body));
  };
  draw();
}

function welcome(go) {
  return h(".onb-body.center",
    h(".logo", "◉"),
    h("h1", "Learn something real in 3 minutes a day"),
    h("p.lead", "Short, factual lessons that build on each other. No courses, just a small daily habit."),
    h("ul.points",
      h("li", h("b", "Up to 3 topics a day"), h("span", "Each one takes under a minute to read.")),
      h("li", h("b", "Built on what you know"), h("span", "Every lesson connects to something you've already learned.")),
      h("li", h("b", "A map that grows"), h("span", "Watch your knowledge branch out over time."))),
    h(".foot", h("button.btn.primary", { onclick: () => go("profile") }, "Get started"), h("p.build", "build 10")));
}

function profile(go) {
  const name = h("input", { placeholder: "First name", maxlength: 30, value: flow.name, autocomplete: "given-name", oninput: (e) => (flow.name = e.target.value) });
  const next = h("button.btn.primary", { onclick: () => { flow.placement = null; go("quiz"); } }, "Continue");
  const sync = () => { next.disabled = flow.picked.size === 0; };
  const cards = Object.entries(CATEGORIES).map(([id, c]) => h("button.pick", { class: flow.picked.has(id) ? "sel" : "", style: { "--c": c.color },
    onclick: (e) => { flow.picked.has(id) ? flow.picked.delete(id) : flow.picked.add(id); e.currentTarget.classList.toggle("sel"); sync(); } },
    h("i.swatch"), h("span", c.label), h("em.tick", "✓")));
  sync();
  return h(".onb-body",
    h("h1", "Let's set you up"),
    h("label.field", h("span", "What should we call you?"), name),
    h("label.field", h("span", "What are you curious about?"), h("small", "Pick one or more. You can change this later.")),
    h(".picks", cards),
    h(".foot", next, h("button.btn.ghost", { onclick: () => go("welcome") }, "Back")));
}

function quiz(go, app, draw) {
  if (!flow.placement) { flow.placement = startPlacement([...flow.picked]); flow.intro = true; }
  const st = flow.placement;
  if (flow.intro) {
    return h(".onb-body.center",
      h("h1", "A quick starting-point check"),
      h("p.lead", `${st.queue.length} short topic${st.queue.length > 1 ? "s" : ""}, up to 3 questions each, about 2 minutes. It's not a test: we use it to begin at the right level and build up from foundations.`),
      h("p.muted", "Not sure? Just tap “I'm not sure”. That's useful information too."),
      h(".foot", h("button.btn.primary", { onclick: () => { flow.intro = false; draw(); } }, "Start quick check"),
        h("button.btn.ghost", { onclick: () => { flow.level = defaultLevel(Object.keys(CATEGORIES)); go("result"); } }, "Skip and start as a beginner")));
  }
  if (isDone(st)) { flow.level = buildLevel(st, Object.keys(CATEGORIES)); queueMicrotask(() => go("result")); return h(".onb-body.center", h("p.muted", "Working out your level…")); }
  const q = currentQuestion(st);
  const opts = shuffle(q.options.map((text, i) => ({ text, ok: i === q.answer })));
  const pick = (ok) => { flow.placement = answer(flow.placement, ok); draw(); };
  const cat = CATEGORIES[q.category];
  return h(".onb-body",
    h(".qmeta", h("span.badge", { style: { "--c": cat.color } }, cat.label), h("span.muted", `Question ${Math.min(st.asked + 1, st.total)}`)),
    h("h2.q", q.q),
    h(".options", opts.map((o) => h("button.opt", { onclick: () => pick(o.ok) }, o.text))),
    h("button.btn.ghost", { onclick: () => pick(false) }, "I'm not sure"));
}

function result(go, app) {
  const lv = flow.level;
  const rows = [...(flow.picked.size ? flow.picked : Object.keys(CATEGORIES))].map((c) => h(".lv-row", { style: { "--c": CATEGORIES[c].color } }, h("i.swatch"), h("span", CATEGORIES[c].label), h("span.spacer"), h("span.pill", { class: "l" + lv.categories[c] }, LEVEL_NAMES[lv.categories[c]])));
  const msg = lv.overall === 1 ? "We'll start with foundations and add depth as you go. Every new topic will build on one you've already met."
    : lv.overall === 2 ? "You know the basics, so we'll skip the very first steps and go for working knowledge."
    : "You have a strong base. We'll focus on deeper, more connected topics.";
  return h(".onb-body.center",
    h(".logo", "✓"),
    h("p.kicker", "Your starting level"), h("h1", lv.name),
    h("p.lead", msg),
    h(".card.lv", rows),
    h(".foot", h("button.btn.primary", { onclick: () => { const n = flow.name.trim(); const cats = [...flow.picked]; app.onboard(n, cats, lv); } }, "Start my first session")));
}

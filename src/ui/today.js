// Today: one full-height "bite" page at a time, in a left-sliding carousel with progressive disclosure.
// A bite unlocks only when the previous one is marked learned. The slide animation is CSS (300ms cubic ease-in-out).
import { h, mount, fmtTime } from "./dom.js";
import { catBadge, completionPanel, trophy, ytId, videoCard, precacheThumbs } from "./components.js";
import { CATEGORIES } from "../core/models.js";
import { relationsOf } from "../core/graph.js";

let loading = null;   // in-flight ensureSession promise
let view = null;      // { sessionId, el, refresh } kept so store updates never rebuild (and never cancel) the animation
let idx = 0, idxFor = null;

export function renderToday(root, app, ui) {
  const s = app.state;
  if (!s.user) return;
  const session = s.sessions.find((x) => x.date === app.today());
  if (!session) {
    view = null;
    loading ||= app.ensureSession().finally(() => { loading = null; });
    return mount(root, h(".card.skeleton", h("h2", "Preparing today's session…"), h("p.muted", s.settings.provider === "offline" ? "Choosing topics that build on what you know." : "Asking your LLM to write concise lessons.")));
  }
  if (view && view.sessionId === session.id && root.contains(view.el)) return view.refresh();
  view = build(root, app, ui, session.id);
}

function build(root, app, ui, sessionId) {
  const cur = () => app.state.sessions.find((x) => x.id === sessionId);
  const n = cur().items.length;
  const unlocked = () => { const i = cur().items.findIndex((x) => x.completionStatus !== "completed"); return i < 0 ? n : i; }; // n = finish page
  if (idxFor !== sessionId) { idxFor = sessionId; idx = unlocked(); }
  idx = Math.min(idx, unlocked());

  const meta = h(".meta"); const steps = h(".steps"); const earned = new Set(cur().items.filter((x) => x.completionStatus === "completed").map((x) => x.id));
  const track = h(".track");
  const slides = cur().items.map((it, i) => makeSlide(app, ui, sessionId, it, i, n, go));
  const finish = h(".slide.finish-slide", { "data-i": n });
  track.append(...slides.map((s) => s.el), finish);

  function go(i) {
    if (i > unlocked()) return;                       // progressive disclosure: locked until previous bite is learned
    idx = i; paint(); (i === n ? finish : slides[i].scroll).scrollTo?.(0, 0);
  }
  function paint() {
    track.style.transform = `translate3d(${-idx * 100}%, 0, 0)`;   // GPU-composited: only transform + opacity animate
    [...slides.map((s) => s.el), finish].forEach((el, i) => { el.inert = i !== idx; el.setAttribute("aria-hidden", i !== idx); });
    const u = unlocked(); const session = cur();
    mount(steps, session.items.map((it, i) => {
      const state = it.completionStatus === "completed" ? "done" : i === u ? "now" : "lock";
      const pop = state === "done" && !earned.has(it.id); if (state === "done") earned.add(it.id);   // pop only the moment it's earned
      return h("button.step", { class: `${state} ${i === idx ? "cur" : ""} ${pop ? "pop" : ""}`, disabled: i > u, "aria-label": `Bite ${i + 1}${state === "done" ? " (completed, gold trophy)" : state === "lock" ? " (locked)" : ""}`, onclick: () => go(i) },
        h("i"), h("span.lab", trophy(state === "done" ? "gold" : "silver", 24), String(i + 1)));
    }));
    const st = app.streak(); const done = session.items.filter((x) => x.completionStatus === "completed").length;
    mount(meta, st.live ? h("span.streak", `🔥 ${st.live}`) : null, h("span", fmtTime(session.totalEstimatedSec)));
  }
  function refresh() {
    const session = cur();
    precacheThumbs(session.items.map((x) => x.videoUrl));   // warm every thumbnail for today's bites up front
    slides.forEach((s, i) => s.update(session.items[i], unlocked()));
    mount(finish, finishPage(app, ui));
    if (idx > unlocked()) idx = unlocked();
    paint();
  }

  const session = cur();
  const el = h(".today",
    h("header.hero", h(".kickrow", h(".kicker", new Date(app.today() + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })), meta),
      h("h1", session.theme), steps),
    session.aiError && h(".note-warn", `LLM unavailable (${session.aiError}); showing built-in lessons.`),
    h(".carousel", track));
  mount(root, el);
  // first paint without animation (e.g. returning from another tab), then enable the 300ms slide
  track.style.transition = "none"; refresh(); void track.offsetWidth; track.style.transition = "";
  return { sessionId, el, refresh };
}

function makeSlide(app, ui, sessionId, it0, i, n, go) {
  const topic = app.graph.byId.get(it0.topicId); const color = CATEGORIES[topic.category].color;
  const rel = relationsOf(app.graph, topic.id);
  const learned = (id) => app.progress().has(id);
  const bar = h(".slide-bar");
  const scroll = h(".slide-scroll");
  const el = h("article.slide.bite", { "data-i": i, style: { "--c": color } }, scroll, bar);
  const fits = [
    rel.prerequisites.length ? h(".fit", h("h4", "Builds on"), rel.prerequisites.map((p) =>
      h("button.fit-row", { onclick: () => ui.openTopic(p.id) }, h("b", p.title, learned(p.id) && h("em.ok", " ✓ learned")), h("span", p.summary)))) : null,
    (rel.children.length || rel.related.length) ? h(".fit", h("h4", "Where it leads"),
      h(".chips", [...rel.children, ...rel.related.filter((r) => !rel.children.includes(r))].slice(0, 6).map((c) =>
        h("button.chip", { style: { "--c": CATEGORIES[c.category].color }, onclick: () => ui.openTopic(c.id) }, c.title)))) : null,
  ];
  let built = null;
  const draw = (it) => {
    const vid = ytId(it.videoUrl);
    mount(scroll,
      h(".row", catBadge(topic.category), it.kind === "review" && h("span.tag.review", "Review"), it.source === "ai" && h("span.tag", "AI")),
      h("h2.title", topic.title),
      it.connection && h(".link", { onclick: () => it.connection.topicId && it.connection.topicId !== topic.id && ui.openTopic(it.connection.topicId) }, "↳ ", it.connection.text),
      h("p.insight", it.coreInsight),
      (it.plain || topic.lesson.plain) && h(".plain", h("b", "In plain terms"), h("p", it.plain || topic.lesson.plain)),
      h("section", h("h4", "Key facts"), h("ol.facts", it.keyFacts.map((f) => h("li", h("span", f))))),
      vid && h("section.learn", h("h4", "Watch & learn more"), videoCard({ url: it.videoUrl, title: it.videoTitle || topic.title, meta: it.videoMeta })),
      h("section", h("h4", "Why it matters"), h("p.body", it.whyItMatters)),
      h("section.habit", h("h4", "Atomic habit"), h("p.body", it.atomicHabit)),
      fits);
    built = it.videoUrl || "";
  };
  const update = (it, unlockedIdx) => {
    if (built === null || built !== (it.videoUrl || "")) draw(it);
    const completed = it.completionStatus === "completed";
    const last = i === n - 1;
    const back = i > 0 ? () => go(i - 1) : null;
    const row = (primary) => h(".cta-row", back && h("button.back-link", { type: "button", onclick: back }, "← Back"), primary);
    if (completed) mount(bar, row(h("button.btn.primary", { onclick: () => go(i + 1) }, last ? "Finish session" : "Next bite →")));   // only seen when revisiting a finished bite
    else if (!bar.querySelector(".confirm")) mount(bar, row(h("button.btn.primary", { onclick: () =>
      mount(bar, completionPanel({ label: last ? "Save & finish" : "Save & next bite →", onBack: back,
        onSave: (r) => { app.completeItem(it.id, r); go(i + 1); } })) }, "Mark as learned")));
  };
  return { el, scroll, update };
}

function finishPage(app, ui) {
  const st = app.streak(); const { suggestions } = app.mapState();
  return h(".finish-card", h(".trophy-big", trophy("gold", 84)), h("h2", "Session complete"),
    h("p.lead", `${st.live} day${st.live === 1 ? "" : "s"} in a row. Longest: ${st.longest}.`),
    suggestions[0] && h("p.muted", "Tomorrow likely branches toward ", h("a", { href: "#", onclick: (e) => { e.preventDefault(); ui.openTopic(suggestions[0].topic.id); } }, suggestions[0].topic.title), "."),
    h("button.btn.primary", { onclick: () => ui.go("map") }, "See your knowledge map"));
}

import { marked } from "marked";
import mermaid from "mermaid";
import { content, PILLARS, SKILLS, CLUSTERS, PRODUCTS, label } from "./content.js";
import { loadState, saveState, scenarioRecord, questionRecord } from "./state.js";

marked.setOptions({ gfm: true, breaks: false });

mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict",
  theme: "base",
  fontFamily: "Avenir Next, Segoe UI, sans-serif",
  themeVariables: {
    primaryColor: "#e5f0ed",
    primaryTextColor: "#1c1915",
    primaryBorderColor: "#1d4e45",
    lineColor: "#1d4e45",
    textColor: "#1c1915",
    fontSize: "15px",
  },
});

const app = document.querySelector("#app");
let state = loadState();
let timerId = null;
let timerEndsAt = 0;
let renderedPath = "";
let diagramSeq = 0;
const revealSets = new Map();

const SCORE_KEYS = [
  ["requirements", "Requirements"],
  ["options", "Options considered"],
  ["decision", "Decision"],
  ["tradeoffs", "Trade-offs"],
  ["risks", "Risks"],
  ["communication", "Communication"],
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderMarkdown(source) {
  if (!source) return "";
  const safe = String(source).replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const html = marked.parse(safe);
  return html.replaceAll("<a href=\"http", "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"http");
}

function parseHash(hash) {
  const raw = (hash || "#/").replace(/^#/, "") || "/";
  const [pathPart, queryPart] = raw.split("?");
  const parts = pathPart.split("/").filter(Boolean);
  return {
    parts,
    params: new URLSearchParams(queryPart || ""),
    path: `/${parts.join("/")}`,
  };
}

function route() {
  return parseHash(location.hash || "#/");
}

function setQuery(updates) {
  const current = route();
  for (const [key, value] of Object.entries(updates)) {
    if (value) current.params.set(key, value);
    else current.params.delete(key);
  }
  const qs = current.params.toString();
  const next = `#${current.path}${qs ? `?${qs}` : ""}`;
  const focus = document.activeElement;
  const selection = focus && "selectionStart" in focus ? [focus.selectionStart, focus.selectionEnd] : null;
  history.replaceState(null, "", next);
  paint();
  if (focus && focus.id) {
    const again = document.getElementById(focus.id);
    if (again) {
      again.focus();
      if (selection && "setSelectionRange" in again) again.setSelectionRange(selection[0], selection[1]);
    }
  }
}

function persistDetail() {
  const { parts } = route();
  if ((parts[0] === "scenarios" || parts[0] === "questions") && parts[1]) {
    state.lastHash = location.hash;
    saveState(state);
  }
}

function stopTimer() {
  if (timerId) clearInterval(timerId);
  timerId = null;
  timerEndsAt = 0;
}

function formatTime(total) {
  const minutes = Math.floor(Math.max(total, 0) / 60);
  const seconds = Math.max(total, 0) % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function runTimer() {
  const output = document.querySelector("#timer");
  if (!output || !timerEndsAt) return;
  const tick = () => {
    const left = Math.ceil((timerEndsAt - Date.now()) / 1000);
    if (!document.querySelector("#timer")) return;
    if (left <= 0) {
      document.querySelector("#timer").textContent = "Time";
      stopTimer();
      return;
    }
    document.querySelector("#timer").textContent = formatTime(left);
  };
  tick();
  if (timerId) clearInterval(timerId);
  timerId = setInterval(tick, 250);
}

function pillarNames(ids = []) {
  return ids.map((id) => label(PILLARS, id)).join(" · ");
}

function tags(ids, list) {
  return ids.map((id) => `<span class="tag">${escapeHtml(label(list, id))}</span>`).join(" ");
}

function scenarioStatus(id) {
  const record = state.scenarios[id];
  if (!record) return "";
  const values = SCORE_KEYS.map(([key]) => Number(record.scores?.[key])).filter((value) => value >= 1);
  if (!values.length) return record.bookmark ? "Bookmarked" : "";
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  return `Scored ${average.toFixed(1)}`;
}

function questionMark(id) {
  return state.questions[id]?.mark || "";
}

function revisitItems() {
  const scenarios = content.scenarios.filter((scenario) => {
    const record = state.scenarios[scenario.id];
    if (!record) return false;
    if (record.bookmark) return true;
    return SCORE_KEYS.some(([key]) => Number(record.scores?.[key]) > 0 && Number(record.scores?.[key]) <= 3);
  });
  const questions = content.questions.filter((question) => {
    const record = state.questions[question.id];
    if (!record) return false;
    return record.bookmark || record.mark === "shaky" || record.mark === "missed";
  });
  return { scenarios, questions };
}

function counts() {
  const scored = content.scenarios.filter((scenario) =>
    SCORE_KEYS.every(([key]) => Number(state.scenarios[scenario.id]?.scores?.[key]) >= 1),
  ).length;
  const marked = content.questions.filter((question) => state.questions[question.id]?.mark).length;
  const revisit = revisitItems();
  return {
    scored,
    marked,
    revisit: revisit.scenarios.length + revisit.questions.length,
  };
}

function shell(crumb, body) {
  const tally = counts();
  const { parts } = route();
  const current = parts[0] || "home";
  const items = [
    ["home", "Home", "#/", ""],
    ["order", "Prep order", "#/order", ""],
    ["pillars", "Pillars", "#/pillars", ""],
    ["method", "How to answer", "#/method", ""],
    ["cribs", "Decision cribs", "#/cribs", String(content.cribs.length)],
    ["products", "Products", "#/products", String(content.products.length)],
    ["scenarios", "Scenarios", "#/scenarios", String(content.scenarios.length)],
    ["questions", "Question bank", "#/questions", String(content.questions.length)],
    ["revisit", "Revisit", "#/revisit", String(tally.revisit)],
  ];
  return `
    <a class="skip" href="#content">Skip to content</a>
    <div class="shell">
      <button class="nav-backdrop" type="button" id="nav-backdrop" aria-label="Close menu" hidden></button>
      <aside class="nav" id="nav">
        <a class="brand" href="#/">
          <small>Personal study desk</small>
          <strong>Architect prep</strong>
        </a>
        ${items
          .map(
            ([id, name, href, count]) => `
              <a class="item" href="${href}" ${current === id || (id === "home" && current === "home") ? 'aria-current="page"' : ""}>
                ${name}${count ? `<span>${count}</span>` : ""}
              </a>`,
          )
          .join("")}
        <p class="nav-note">Checked against the Architecture Center, with a delivery-screen pass in December 2026. A personal prep aid, not official Salesforce material.</p>
      </aside>
      <div class="main-wrap">
        <header class="top">
          <button class="btn nav-toggle" type="button" id="nav-toggle" aria-expanded="false" aria-controls="nav">Menu</button>
          <p class="crumb">${crumb}</p>
        </header>
        <main id="content">${body}</main>
      </div>
    </div>`;
}

function homePage() {
  const tally = counts();
  const resume = state.lastHash && state.lastHash !== "#/" ? state.lastHash : "";
  const path = content.framework.studyPath
    .map(
      (step, index) => `
        <li>
          <span class="n">${index + 1}</span>
          <div><a href="${step.href}">${escapeHtml(step.title)}</a><div class="meta">${escapeHtml(step.detail)}</div></div>
        </li>`,
    )
    .join("");
  return shell(
    "Home",
    `
      <div class="measure">
        <h1>Prepare the judgment, then the vocabulary.</h1>
        <p class="lede">${escapeHtml(content.framework.lede)}</p>
        <div class="toolbar">
          ${resume ? `<a class="btn primary" href="${escapeHtml(resume)}">Resume last item</a>` : ""}
          <a class="btn${resume ? "" : " primary"}" href="#/order">Prep order</a>
          <a class="btn" href="#/products/gtm">SaaS GTM</a>
          <a class="btn" href="#/scenarios">${content.scenarios.length} scenarios</a>
          <a class="btn" href="#/questions">${content.questions.length} questions</a>
        </div>
        <div class="stats">
          <div class="stat"><strong>${tally.scored}</strong><span>scenarios fully scored</span></div>
          <div class="stat"><strong>${tally.marked}</strong><span>questions marked</span></div>
          <div class="stat"><strong>${tally.revisit}</strong><span>on the revisit queue</span></div>
        </div>
      </div>
      <div class="cards">
        ${content.framework.pillars
          .map(
            (pillar) => `
              <a class="card" href="#/pillars/${pillar.id}">
                <h2>${escapeHtml(pillar.name)}</h2>
                <p>${escapeHtml(pillar.summary)}</p>
              </a>`,
          )
          .join("")}
      </div>
      <h2>Commercial products</h2>
      <p class="lede">SaaS go-to-market first, then the clouds as decisions. Agentforce is the actor. AI is the broader design.</p>
      <div class="cards">
        ${content.products
          .map(
            (product) => `
              <a class="card" href="#/products/${product.id}">
                <h2>${escapeHtml(product.name)}</h2>
                <p>${escapeHtml(product.summary)}</p>
              </a>`,
          )
          .join("")}
      </div>
      <section class="panel measure">
        <h2>Study path</h2>
        <p><a href="#/order">Recommended prep order</a></p>
        <ol class="path">${path}</ol>
      </section>
      <p class="foot-note">${escapeHtml(content.framework.disclaimer)}</p>
    `,
  );
}

function pillarsPage() {
  const legacy = content.framework.legacy
    .map(
      (row) => `<li><strong>${escapeHtml(row.from)}</strong> now lives mainly in ${escapeHtml(row.to)}. ${escapeHtml(row.note)}</li>`,
    )
    .join("");
  return shell(
    "Pillars",
    `
      <div class="measure">
        <h1>Five pillars, one north star.</h1>
        <p class="lede">The Architecture Center is the source. This map is the version you can rehearse out loud.</p>
        <p><a href="https://architect.salesforce.com/" target="_blank" rel="noopener noreferrer">architect.salesforce.com</a></p>
      </div>
      <div class="cards">
        ${content.framework.pillars
          .map(
            (pillar) => `
              <a class="card" href="#/pillars/${pillar.id}">
                <h2>${escapeHtml(pillar.name)}</h2>
                <p>${escapeHtml(pillar.summary)}</p>
              </a>`,
          )
          .join("")}
      </div>
      <section class="prose measure">
        <h2>If you learned Trusted, Easy, Adaptable</h2>
        <p>That model was retired as the organizing frame in 2026. The guidance did not disappear. Use the old name only to translate yourself, then speak in the five pillars.</p>
        <ul>${legacy}</ul>
        <p>${renderMarkdown(content.framework.agenticNote)}</p>
      </section>
    `,
  );
}

function pillarPage(id) {
  const pillar = content.framework.pillars.find((item) => item.id === id);
  if (!pillar) return missing("Pillar");
  const related = content.scenarios.filter((scenario) => scenario.pillars.includes(id));
  return shell(
    `<a href="#/pillars">Pillars</a> / ${escapeHtml(pillar.name)}`,
    `
      <article class="prose">
        <h1>${escapeHtml(pillar.name)}</h1>
        <p class="lede">${escapeHtml(pillar.summary)}</p>
        <p><a href="${pillar.url}" target="_blank" rel="noopener noreferrer">Official pillar guidance</a></p>
        <h2>Principles to say out loud</h2>
        <ul>${pillar.principles.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <h2>What a strong answer sounds like</h2>
        ${renderMarkdown(pillar.soundsLike)}
        <h2>When the system is agentic</h2>
        ${renderMarkdown(pillar.agentic)}
        <h2>Old name</h2>
        <p>${escapeHtml(pillar.legacy)}</p>
      </article>
      <h2>Scenarios that force this pillar</h2>
      <div class="list">${related.map(scenarioRow).join("") || "<p>None yet.</p>"}</div>
    `,
  );
}

function productsPage() {
  return shell(
    "Products",
    `
      <div class="measure">
        <h1>Products, as decisions.</h1>
        <p class="lede">Each section is what an architect owns and refuses. Feature tours belong in the product docs, which you confirm before you name a SKU.</p>
      </div>
      <div class="cards">
        ${content.products
          .map(
            (product) => `
              <a class="card" href="#/products/${product.id}">
                <h2>${escapeHtml(product.name)}</h2>
                <p>${escapeHtml(product.summary)}</p>
              </a>`,
          )
          .join("")}
      </div>
    `,
  );
}

function productPage(id) {
  const product = content.products.find((item) => item.id === id);
  if (!product) return missing("Product");
  const relatedScenarios = content.scenarios.filter((scenario) => (scenario.products || []).includes(id));
  const relatedQuestions = content.questions.filter((question) => question.product === id);
  const seeAlso = (product.seeAlso || [])
    .map((relatedId) => {
      const related = content.products.find((item) => item.id === relatedId);
      return related ? `<a class="tag" href="#/products/${related.id}">${escapeHtml(related.name)}</a>` : "";
    })
    .join("");
  return shell(
    `<a href="#/products">Products</a> / ${escapeHtml(product.name)}`,
    `
      <article class="prose measure">
        <h1>${escapeHtml(product.name)}</h1>
        <p class="lede">${escapeHtml(product.summary)}</p>
        <p>${product.links
          .map(
            (link) =>
              `<a href="${link.href}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`,
          )
          .join(" · ")}</p>
        <h2>What you own</h2>
        <ul>${product.owns.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <h2>What you refuse</h2>
        <ul>${product.refuses.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <h2>Decisions to defend</h2>
        ${product.decisions
          .map(
            (decision) => `<h3>${escapeHtml(decision.title)}</h3><p>${escapeHtml(decision.body)}</p>`,
          )
          .join("")}
        <h2>Traps</h2>
        <ul>${product.traps.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        <h2>Say it in a minute</h2>
        <p>${escapeHtml(product.say)}</p>
        ${seeAlso ? `<h2>Keep going</h2><p class="row">${seeAlso}</p>` : ""}
      </article>
      <h2>Scenarios</h2>
      <div class="list">${relatedScenarios.map(scenarioRow).join("") || "<p class='meta'>None yet.</p>"}</div>
      <h2>Questions in this section</h2>
      <p class="meta"><a href="#/questions?product=${product.id}">Practice these with answers hidden</a> · ${relatedQuestions.length} questions</p>
      <div class="list">${relatedQuestions.map(questionRow).join("")}</div>
    `,
  );
}

function linkRow(href, labelText) {
  return `<a href="${href}">${escapeHtml(labelText)}</a>`;
}

function drillsByOrder(orders = []) {
  return orders
    .map((order) => content.scenarios.find((scenario) => scenario.order === order))
    .filter(Boolean);
}

function groupMarkup(group, { heading = true } = {}) {
  const links = [...(group.links || [])];
  for (const id of group.cribs || []) {
    const crib = content.cribs.find((item) => item.id === id);
    if (crib) links.push({ href: `#/cribs/${crib.id}`, label: crib.title });
  }
  const linkHtml = links.length
    ? `<div class="order-links">${links.map((link) => linkRow(link.href, link.label)).join("")}</div>`
    : "";
  const drills = drillsByOrder([...(group.drills || []), ...(group.capstones || [])]);
  const drillHtml = drills.length ? `<div class="list">${drills.map(scenarioRow).join("")}</div>` : "";
  const note = group.note ? `<p class="meta">${escapeHtml(group.note)}</p>` : "";
  const title = heading && group.label ? `<h3>${escapeHtml(group.label)}</h3>` : "";
  return `${title}${note}${linkHtml}${drillHtml}`;
}

function orderPage() {
  const plan = content.prepOrder;
  const passes = plan.passes
    .map((pass, index) => {
      const tracks = (pass.tracks || [])
        .map(
          (track) => `
            <div class="track">
              <h3>${escapeHtml(track.title)}</h3>
              ${track.note ? `<p class="meta">${escapeHtml(track.note)}</p>` : ""}
              ${groupMarkup({ cribs: track.cribs, drills: track.drills, capstones: track.capstones }, { heading: false })}
            </div>`,
        )
        .join("");
      return `
        <section class="panel measure">
          <h2><span class="n">${index + 1}</span> ${escapeHtml(pass.title)}</h2>
          <p>${escapeHtml(pass.note)}</p>
          ${tracks}
          ${(pass.groups || []).map(groupMarkup).join("")}
        </section>`;
    })
    .join("");
  return shell(
    "Prep order",
    `
      <div class="measure">
        <h1>${escapeHtml(plan.title)}</h1>
        <p class="lede">${escapeHtml(plan.lede)}</p>
        <p>${escapeHtml(plan.daily)}</p>
        <p><a class="btn primary" href="#/revisit">Start from Revisit</a></p>
      </div>
      ${passes}
    `,
  );
}

function methodPage() {
  return shell(
    "How to answer",
    `<article class="prose"><h1>${escapeHtml(content.method.title)}</h1>${renderMarkdown(content.method.body)}</article>`,
  );
}

function cribsPage() {
  return shell(
    "Decision cribs",
    `
      <div class="measure">
        <h1>Decision cribs</h1>
        <p class="lede">Checklists you can run in the room. Each one points back to the Architecture Center instead of replacing it.</p>
      </div>
      <div class="cards">
        ${content.cribs
          .map(
            (crib) => `
              <a class="card" href="#/cribs/${crib.id}">
                <h2>${escapeHtml(crib.title)}</h2>
                <p>${escapeHtml(crib.summary)}</p>
              </a>`,
          )
          .join("")}
      </div>
    `,
  );
}

function cribPage(id) {
  const crib = content.cribs.find((item) => item.id === id);
  if (!crib) return missing("Crib");
  return shell(
    `<a href="#/cribs">Decision cribs</a> / ${escapeHtml(crib.title)}`,
    `<article class="prose"><h1>${escapeHtml(crib.title)}</h1><p class="lede">${escapeHtml(crib.summary)}</p>${renderMarkdown(crib.body)}</article>`,
  );
}

function scenarioRow(scenario) {
  const status = scenarioStatus(scenario.id);
  return `
    <a class="s-row" href="#/scenarios/${scenario.id}">
      <div class="row">
        <span class="num">${String(scenario.order).padStart(2, "0")}</span>
        <strong>${escapeHtml(scenario.title)}</strong>
        ${status ? `<span class="meta">${escapeHtml(status)}</span>` : ""}
      </div>
      <div class="row" style="margin-top:0.35rem">
        ${tags(scenario.pillars, PILLARS)}
        <span class="tag">${scenario.kind === "capstone" ? "Capstone" : `${scenario.minutes} min`}</span>
      </div>
    </a>`;
}

function filteredScenarios() {
  const { params } = route();
  const pillar = params.get("pillar") || "";
  const role = params.get("role") || "";
  const skill = params.get("skill") || "";
  const q = (params.get("q") || "").trim().toLowerCase();
  return content.scenarios.filter((scenario) => {
    if (pillar && !scenario.pillars.includes(pillar)) return false;
    if (role && !scenario.tracks.includes(role)) return false;
    if (skill && !scenario.skills.includes(skill)) return false;
    if (params.get("product") && !(scenario.products || []).includes(params.get("product"))) return false;
    if (!q) return true;
    const haystack = `${scenario.title} ${scenario.brief} ${scenario.question}`.toLowerCase();
    return haystack.includes(q);
  });
}

function scenarioListPage() {
  const { params } = route();
  const rows = filteredScenarios();
  const select = (name, labelText, options, current) => `
    <label class="field">${labelText}
      <select id="filter-${name}" data-filter="${name}">
        <option value="">All</option>
        ${options
          .map(([id, text]) => `<option value="${id}" ${current === id ? "selected" : ""}>${escapeHtml(text)}</option>`)
          .join("")}
      </select>
    </label>`;
  return shell(
    "Scenarios",
    `
      <div class="measure">
        <h1>Scenario library</h1>
        <p class="lede">${content.scenarios.length} original designs, including a SaaS go-to-market set. Read the brief, decide, then reveal the model answer one section at a time.</p>
      </div>
      <div class="filters">
        <label class="field">Search
          <input id="filter-q" data-filter="q" type="search" placeholder="Sharing, agent, ERP…" value="${escapeHtml(params.get("q") || "")}" />
        </label>
        ${select("pillar", "Pillar", PILLARS, params.get("pillar") || "")}
        ${select("role", "Role", [["solution", "Solution architect"], ["technical", "Technical architect"]], params.get("role") || "")}
        ${select("skill", "Skill", SKILLS, params.get("skill") || "")}
        ${select("product", "Product", PRODUCTS, params.get("product") || "")}
      </div>
      <p class="meta" id="list-count">${rows.length} shown</p>
      <div class="list" id="list">${rows.map(scenarioRow).join("")}</div>
    `,
  );
}

function scenarioPage(id) {
  const scenario = content.scenarioById.get(id);
  if (!scenario) return missing("Scenario");
  const record = scenarioRecord(state, id);
  const revealed = revealSets.get(id) || new Set();
  const sections = scenario.sections
    .map((section, index) => {
      const open = revealed.has(section.id);
      const diagram = section.mermaid
        ? `<div class="diagram"><pre class="mermaid-source">${escapeHtml(section.mermaid)}</pre><div class="diagram-out"></div></div>`
        : "";
      return `
        <section class="section" data-section="${section.id}">
          <h2>${index + 1}. ${escapeHtml(section.title)}</h2>
          ${
            open
              ? `<div class="prose">${diagram}${renderMarkdown(section.body || "")}</div>`
              : `<div class="hidden-block">Hidden until you reveal it.</div>`
          }
        </section>`;
    })
    .join("");
  const related = (content.questionsByScenario.get(id) || [])
    .slice(0, 6)
    .map(
      (question) =>
        `<li><a href="#/questions/${question.id}">${escapeHtml(question.question)}</a></li>`,
    )
    .join("");
  const scores = SCORE_KEYS.map(([key, name]) => {
    const current = Number(record.scores[key] || 0);
    const radios = [1, 2, 3, 4, 5]
      .map(
        (value) => `
          <label>${value}
            <input type="radio" name="score-${key}" value="${value}" ${current === value ? "checked" : ""} />
          </label>`,
      )
      .join("");
    return `<fieldset><legend>${name}</legend><div class="rates">${radios}</div></fieldset>`;
  }).join("");
  return shell(
    `<a href="#/scenarios">Scenarios</a> / ${String(scenario.order).padStart(2, "0")}`,
    `
      <article>
        <div class="measure">
          <p class="meta">${escapeHtml(pillarNames(scenario.pillars))} · ${scenario.kind === "capstone" ? "Capstone" : "Drill"} · ${scenario.minutes} min</p>
          <p class="row">${(scenario.products || [])
            .map(
              (productId) =>
                `<a class="tag" href="#/products/${productId}">${escapeHtml(label(PRODUCTS, productId))}</a>`,
            )
            .join("")}</p>
          <h1>${escapeHtml(scenario.title)}</h1>
          <div class="row">${tags(scenario.tracks.map((track) => (track === "solution" ? "solution" : "technical")), [["solution", "Solution architect"], ["technical", "Technical architect"]])} ${tags(scenario.skills, SKILLS)}</div>
        </div>
        <div class="toolbar practice">
          <button class="btn" type="button" id="bookmark" aria-pressed="${record.bookmark ? "true" : "false"}">${record.bookmark ? "Bookmarked" : "Bookmark"}</button>
          <button class="btn primary" type="button" id="reveal-next">Reveal next</button>
          <button class="btn" type="button" id="reveal-all">Reveal all</button>
          <button class="btn" type="button" id="hide-answers">Hide answers</button>
          <button class="btn" type="button" id="start-timer" data-seconds="${scenario.minutes * 60}">Start ${scenario.minutes}:00</button>
          <span class="timer" id="timer" aria-live="polite"></span>
        </div>
        <section class="prose measure">
          <h2>Brief</h2>
          ${renderMarkdown(scenario.brief)}
          <h2>The question in the room</h2>
          <p><strong>${escapeHtml(scenario.question)}</strong></p>
        </section>
        ${sections}
        ${related ? `<section class="prose measure"><h2>Related questions</h2><ul>${related}</ul></section>` : ""}
        <section class="panel measure">
          <h2>Score yourself</h2>
          <p class="meta">1 is a gap. 3 would survive a follow-up. 5 is a decision you could defend to a skeptical peer.</p>
          <form id="score-form" class="scores">${scores}</form>
        </section>
      </article>
    `,
  );
}

function filteredQuestions() {
  const { params } = route();
  const cluster = params.get("cluster") || "";
  const pillar = params.get("pillar") || "";
  const role = params.get("role") || "";
  const era = params.get("era") || "";
  const mark = params.get("mark") || "";
  const q = (params.get("q") || "").trim().toLowerCase();
  return content.questions.filter((question) => {
    if (cluster && question.cluster !== cluster) return false;
    if (pillar && !question.pillars.includes(pillar)) return false;
    if (role && !question.roles.includes(role)) return false;
    if (era && question.era !== era) return false;
    if (params.get("product") && question.product !== params.get("product")) return false;
    if (mark === "open" && questionMark(question.id)) return false;
    if (mark && mark !== "open" && questionMark(question.id) !== mark) return false;
    if (!q) return true;
    return `${question.question} ${question.answer}`.toLowerCase().includes(q);
  });
}

function questionRow(question) {
  const mark = questionMark(question.id);
  return `
    <a class="q-row" href="#/questions/${question.id}">
      <span class="num">${String(question.n).padStart(3, "0")}</span>
      <strong>${escapeHtml(question.question)}</strong>
      ${mark ? `<span class="mark ${mark}">${mark}</span>` : `<span class="mark"></span>`}
    </a>`;
}

function questionListPage() {
  const { params } = route();
  const rows = filteredQuestions();
  const select = (name, labelText, options, current) => `
    <label class="field">${labelText}
      <select id="filter-${name}" data-filter="${name}">
        <option value="">All</option>
        ${options
          .map(([id, text]) => `<option value="${id}" ${current === id ? "selected" : ""}>${escapeHtml(text)}</option>`)
          .join("")}
      </select>
    </label>`;
  return shell(
    "Question bank",
    `
      <div class="measure">
        <h1>${content.questions.length} complex questions</h1>
        <div class="prose">${renderMarkdown(content.framework.questionIntro)}</div>
      </div>
      <div class="filters">
        <label class="field">Search
          <input id="filter-q" data-filter="q" type="search" placeholder="CDC, residency, Trust Layer…" value="${escapeHtml(params.get("q") || "")}" />
        </label>
        ${select("cluster", "Cluster", CLUSTERS, params.get("cluster") || "")}
        ${select("pillar", "Pillar", PILLARS, params.get("pillar") || "")}
        ${select("role", "Role", [["solution", "Solution architect"], ["technical", "Technical architect"]], params.get("role") || "")}
        ${select("era", "Vintage", [["core", "Standing questions"], ["2026", "2026 shifts"]], params.get("era") || "")}
        ${select("product", "Product", PRODUCTS, params.get("product") || "")}
        ${select("mark", "Mark", [["open", "Not marked"], ["solid", "Solid"], ["shaky", "Shaky"], ["missed", "Missed"]], params.get("mark") || "")}
      </div>
      <p class="meta" id="list-count">${rows.length} shown</p>
      <div class="list" id="list">${rows.map(questionRow).join("")}</div>
    `,
  );
}

function questionPage(id) {
  const question = content.questionById.get(id);
  if (!question) return missing("Question");
  const record = questionRecord(state, id);
  const open = (revealSets.get(`q-${id}`) || new Set()).has("answer");
  const index = content.questions.findIndex((item) => item.id === id);
  const previous = content.questions[index - 1];
  const next = content.questions[index + 1];
  const deeper = question.deeper ? content.scenarioById.get(question.deeper) : null;
  return shell(
    `<a href="#/questions">Question bank</a> / ${String(question.n).padStart(3, "0")}`,
    `
      <article class="measure">
        <p class="meta">${escapeHtml(label(CLUSTERS, question.cluster))} · ${escapeHtml(pillarNames(question.pillars))} · ${question.era === "2026" ? "2026 shift" : "Standing question"}${question.product ? ` · <a href="#/products/${question.product}">${escapeHtml(label(PRODUCTS, question.product))}</a>` : ""}</p>
        <h1>${escapeHtml(question.question)}</h1>
        <div class="row">${tags(question.roles, [["solution", "Solution architect"], ["technical", "Technical architect"]])}</div>
        <div class="toolbar practice">
          <button class="btn" type="button" id="bookmark" aria-pressed="${record.bookmark ? "true" : "false"}">${record.bookmark ? "Bookmarked" : "Bookmark"}</button>
          <button class="btn primary" type="button" id="reveal-answer">${open ? "Answer visible" : "Reveal answer"}</button>
          <button class="btn" type="button" id="start-timer" data-seconds="180">Start 3:00</button>
          <span class="timer" id="timer" aria-live="polite"></span>
        </div>
        ${
          open
            ? `
              <section class="prose">
                <h2>What they are listening for</h2>
                ${renderMarkdown(question.listening)}
                <h2>Say this</h2>
                ${renderMarkdown(question.answer)}
                <h2>If they push</h2>
                <p><strong>${escapeHtml(question.pushback.q)}</strong></p>
                ${renderMarkdown(question.pushback.a)}
                ${deeper ? `<p>Work it as a full design: <a href="#/scenarios/${deeper.id}">${escapeHtml(deeper.title)}</a></p>` : ""}
              </section>`
            : `<div class="hidden-block">Answer hidden. Decide first, then reveal.</div>`
        }
        <div class="toolbar marks">
          ${["solid", "shaky", "missed"]
            .map(
              (mark) =>
                `<button class="btn ${mark === "missed" ? "danger" : mark === "shaky" ? "warn" : ""}" type="button" data-mark="${mark}" aria-pressed="${record.mark === mark ? "true" : "false"}">${mark}</button>`,
            )
            .join("")}
        </div>
        <div class="toolbar">
          ${previous ? `<a class="btn" href="#/questions/${previous.id}">Previous</a>` : ""}
          ${next ? `<a class="btn" href="#/questions/${next.id}">Next</a>` : ""}
        </div>
      </article>
    `,
  );
}

function revisitPage() {
  const items = revisitItems();
  return shell(
    "Revisit",
    `
      <div class="measure">
        <h1>Revisit queue</h1>
        <p class="lede">Bookmarks, scenario scores of 3 or below, and questions you marked shaky or missed.</p>
      </div>
      <h2>Scenarios</h2>
      <div class="list">${items.scenarios.map(scenarioRow).join("") || "<p class='meta'>None yet.</p>"}</div>
      <h2>Questions</h2>
      <div class="list">${items.questions.map(questionRow).join("") || "<p class='meta'>None yet.</p>"}</div>
    `,
  );
}

function missing(kind) {
  return shell(kind, `<h1>${kind} not found</h1><p><a href="#/">Back home</a></p>`);
}

function paint() {
  const { path } = route();
  if (path !== renderedPath) {
    stopTimer();
    renderedPath = path;
  }
  const { parts } = route();
  let html = homePage();
  if (parts[0] === "pillars" && parts[1]) html = pillarPage(parts[1]);
  else if (parts[0] === "pillars") html = pillarsPage();
  else if (parts[0] === "order") html = orderPage();
  else if (parts[0] === "method") html = methodPage();
  else if (parts[0] === "cribs" && parts[1]) html = cribPage(parts[1]);
  else if (parts[0] === "cribs") html = cribsPage();
  else if (parts[0] === "products" && parts[1]) html = productPage(parts[1]);
  else if (parts[0] === "products") html = productsPage();
  else if (parts[0] === "scenarios" && parts[1]) html = scenarioPage(parts[1]);
  else if (parts[0] === "scenarios") html = scenarioListPage();
  else if (parts[0] === "questions" && parts[1]) html = questionPage(parts[1]);
  else if (parts[0] === "questions") html = questionListPage();
  else if (parts[0] === "revisit") html = revisitPage();
  else if (parts[0]) html = missing("Page");
  app.innerHTML = html;
  bind();
  drawDiagrams();
  const heading = document.querySelector("#content h1");
  if (heading && !document.getElementById("filter-q")?.matches(":focus")) heading.setAttribute("tabindex", "-1");
}

function bind() {
  const nav = document.querySelector("#nav");
  const toggle = document.querySelector("#nav-toggle");
  const backdrop = document.querySelector("#nav-backdrop");
  const setMenu = (open) => {
    nav?.classList.toggle("open", open);
    document.body.classList.toggle("nav-open", open);
    toggle?.setAttribute("aria-expanded", open ? "true" : "false");
    if (backdrop) backdrop.hidden = !open;
  };
  toggle?.addEventListener("click", () => setMenu(!nav?.classList.contains("open")));
  backdrop?.addEventListener("click", () => setMenu(false));
  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.querySelectorAll("[data-filter]").forEach((element) => {
    const eventName = element.tagName === "INPUT" ? "input" : "change";
    element.addEventListener(eventName, () => {
      setQuery({ [element.dataset.filter]: element.value.trim() });
    });
  });
  document.querySelector("#bookmark")?.addEventListener("click", () => {
    const { parts } = route();
    if (parts[0] === "scenarios") {
      const record = scenarioRecord(state, parts[1]);
      record.bookmark = !record.bookmark;
    } else {
      const record = questionRecord(state, parts[1]);
      record.bookmark = !record.bookmark;
    }
    saveState(state);
    paint();
  });
  document.querySelector("#reveal-next")?.addEventListener("click", revealNext);
  document.querySelector("#reveal-all")?.addEventListener("click", () => {
    const scenario = content.scenarioById.get(route().parts[1]);
    revealSets.set(scenario.id, new Set(scenario.sections.map((section) => section.id)));
    paint();
  });
  document.querySelector("#hide-answers")?.addEventListener("click", () => {
    revealSets.set(route().parts[1], new Set());
    paint();
  });
  document.querySelector("#reveal-answer")?.addEventListener("click", () => {
    const id = route().parts[1];
    const key = `q-${id}`;
    const set = revealSets.get(key) || new Set();
    set.add("answer");
    revealSets.set(key, set);
    paint();
  });
  document.querySelector("#start-timer")?.addEventListener("click", (event) => {
    const seconds = Number(event.currentTarget.dataset.seconds);
    stopTimer();
    timerEndsAt = Date.now() + seconds * 1000;
    renderedPath = route().path;
    runTimer();
  });
  runTimer();
  document.querySelector("#score-form")?.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const key = input.name.replace("score-", "");
    const record = scenarioRecord(state, route().parts[1]);
    record.scores[key] = Number(input.value);
    saveState(state);
  });
  document.querySelectorAll("[data-mark]").forEach((button) => {
    button.addEventListener("click", () => {
      const record = questionRecord(state, route().parts[1]);
      record.mark = button.dataset.mark;
      saveState(state);
      paint();
    });
  });
}

function revealNext() {
  const scenario = content.scenarioById.get(route().parts[1]);
  if (!scenario) return;
  const set = revealSets.get(scenario.id) || new Set();
  const next = scenario.sections.find((section) => !set.has(section.id));
  if (next) set.add(next.id);
  revealSets.set(scenario.id, set);
  paint();
}

async function drawDiagrams() {
  const blocks = [...document.querySelectorAll(".diagram")];
  for (const block of blocks) {
    const source = block.querySelector(".mermaid-source")?.textContent;
    const output = block.querySelector(".diagram-out");
    if (!source || !output) continue;
    try {
      diagramSeq += 1;
      const rendered = await mermaid.render(`diagram-${diagramSeq}`, source);
      output.innerHTML = rendered.svg;
    } catch (error) {
      output.innerHTML = `<p class="diagram-error">Diagram failed: ${escapeHtml(error.message || "unknown error")}</p>`;
    }
  }
}

document.addEventListener("keydown", (event) => {
  if (event.target instanceof HTMLElement && event.target.matches("input, textarea, select")) return;
  if (event.key === "]" && route().parts[0] === "scenarios" && route().parts[1]) revealNext();
});

window.addEventListener("hashchange", () => {
  persistDetail();
  paint();
});

if (!location.hash) location.hash = "#/";
else {
  persistDetail();
  paint();
}

if (content.products.length !== 7) {
  console.warn(`Expected 7 product sections, found ${content.products.length}.`);
}

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");

async function loadDir(dir) {
  const files = (await readdir(path.join(root, dir))).filter((file) => file.endsWith(".js"));
  const values = [];
  for (const file of files) {
    const loaded = await import(pathToFileURL(path.join(root, dir, file)).href);
    const item = loaded.default;
    values.push(...(Array.isArray(item) ? item : [item]));
  }
  return values;
}

const scenarios = await loadDir("content/scenarios");
const questions = await loadDir("content/questions");
const errors = [];

function unique(items, key) {
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item[key])) errors.push(`Duplicate ${key}: ${item[key]}`);
    seen.add(item[key]);
  }
}

unique(scenarios, "id");
unique(scenarios, "order");
unique(questions, "id");
unique(questions, "n");

if (scenarios.length !== 50) errors.push(`Expected 50 scenarios, found ${scenarios.length}`);
if (questions.length !== 299) errors.push(`Expected 299 questions, found ${questions.length}`);

const orders = scenarios.map((scenario) => scenario.order).sort((a, b) => a - b);
if (orders[0] !== 1 || orders.at(-1) !== scenarios.length) errors.push("Scenario order is not contiguous from 1");

const numbers = questions.map((question) => question.n).sort((a, b) => a - b);
for (let index = 0; index < questions.length; index += 1) {
  if (numbers[index] !== index + 1) {
    errors.push(`Question numbers are not contiguous near ${numbers[index]}`);
    break;
  }
}

for (const scenario of scenarios) {
  for (const field of ["title", "brief", "question", "sections"]) {
    if (!scenario[field]) errors.push(`${scenario.id} missing ${field}`);
  }
  const ids = new Set((scenario.sections || []).map((section) => section.id));
  for (const required of ["testing", "assumptions", "architecture", "rejected", "diagram", "tradeoffs", "risks", "say", "followups", "antipatterns", "sources"]) {
    if (!ids.has(required)) errors.push(`${scenario.id} missing section ${required}`);
  }
  const diagram = (scenario.sections || []).find((section) => section.id === "diagram");
  if (diagram && !diagram.mermaid?.includes("flowchart")) errors.push(`${scenario.id} diagram is not a flowchart`);
}

for (const question of questions) {
  for (const field of ["question", "listening", "answer", "pushback", "cluster", "era"]) {
    if (!question[field]) errors.push(`q${question.n} missing ${field}`);
  }
  if (!question.pushback?.q || !question.pushback?.a) errors.push(`q${question.n} missing pushback`);
}

const products = (await import(pathToFileURL(path.join(root, "content/products.js")).href)).default;
const productIds = ["gtm", "sales", "service", "revenue", "experience", "agentforce", "ai"];
if (products.length !== productIds.length) errors.push(`Expected ${productIds.length} products, found ${products.length}`);
for (const id of productIds) {
  const product = products.find((item) => item.id === id);
  if (!product) errors.push(`Missing product ${id}`);
  else {
    for (const field of ["summary", "owns", "refuses", "decisions", "traps", "say", "links"]) {
      if (!product[field] || (Array.isArray(product[field]) && product[field].length === 0)) {
        errors.push(`${id} missing ${field}`);
      }
    }
    if ((product.decisions || []).length < 4) errors.push(`${id} needs at least 4 decisions`);
  }
}
const tagged = questions.filter((question) => question.product);
if (tagged.length < 70) errors.push(`Expected product-tagged questions, found ${tagged.length}`);
for (const question of questions) {
  if (question.product && !productIds.includes(question.product)) {
    errors.push(`q${question.n} has unknown product ${question.product}`);
  }
}
const framework = await readFile(path.join(root, "content/framework.js"), "utf8");
if (!framework.includes("December 2026")) errors.push("Framework is missing the review date");

const prepOrder = (await import(pathToFileURL(path.join(root, "content/prep-order.js")).href)).default;
const cribs = (await import(pathToFileURL(path.join(root, "content/cribs.js")).href)).default;
const cribIds = new Set(cribs.map((crib) => crib.id));
const scenarioOrders = new Set(scenarios.map((scenario) => scenario.order));
function checkPrep(node) {
  for (const id of node.cribs || []) {
    if (!cribIds.has(id)) errors.push(`Prep order references missing crib ${id}`);
  }
  for (const order of [...(node.drills || []), ...(node.capstones || [])]) {
    if (!scenarioOrders.has(order)) errors.push(`Prep order references missing scenario ${order}`);
  }
  for (const link of node.links || []) {
    const product = link.href?.match(/^#\/products\/([^/?]+)$/);
    if (product && !productIds.includes(product[1])) errors.push(`Prep order references missing product ${product[1]}`);
  }
  for (const child of [...(node.groups || []), ...(node.tracks || []), ...(node.passes || [])]) checkPrep(child);
}
if (!prepOrder.passes || prepOrder.passes.length !== 5) errors.push("Prep order should have five passes");
checkPrep(prepOrder);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`OK: ${scenarios.length} scenarios, ${questions.length} questions`);

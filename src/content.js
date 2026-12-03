import framework from "../content/framework.js";
import method from "../content/method.js";
import cribs from "../content/cribs.js";
import products from "../content/products.js";
import prepOrder from "../content/prep-order.js";

const scenarioModules = import.meta.glob("../content/scenarios/*.js", { eager: true });
const questionModules = import.meta.glob("../content/questions/*.js", { eager: true });

function unwrap(module) {
  const value = module.default;
  return Array.isArray(value) ? value : [value];
}

const scenarios = Object.values(scenarioModules)
  .flatMap(unwrap)
  .sort((a, b) => a.order - b.order);

const PRODUCT_TAGS = {
  q13: "gtm",
  q31: "gtm",
  q65: "gtm",
  q91: "experience",
  q98: "experience",
  q115: "sales",
  q116: "revenue",
  q117: "experience",
  q118: "service",
  q119: "revenue",
  q120: "revenue",
  q121: "service",
  q122: "gtm",
  q123: "service",
  q126: "gtm",
  q128: "gtm",
  q129: "gtm",
  q136: "ai",
  q144: "ai",
  q149: "agentforce",
  q150: "agentforce",
  q151: "agentforce",
  q152: "ai",
  q153: "agentforce",
  q154: "ai",
  q155: "agentforce",
  q156: "agentforce",
  q157: "agentforce",
  q158: "agentforce",
  q159: "agentforce",
  q160: "agentforce",
  q161: "agentforce",
  q162: "agentforce",
  q163: "agentforce",
  q164: "agentforce",
  q165: "agentforce",
  q166: "agentforce",
  q167: "revenue",
  q176: "revenue",
  q189: "gtm",
  q192: "gtm",
  q194: "ai",
  q197: "ai",
  q198: "ai",
  q199: "agentforce",
  q200: "ai",
};

const questions = Object.values(questionModules)
  .flatMap(unwrap)
  .map((question) => ({
    ...question,
    product: question.product || PRODUCT_TAGS[question.id] || null,
  }))
  .sort((a, b) => a.n - b.n);

const scenarioById = new Map(scenarios.map((scenario) => [scenario.id, scenario]));
const questionById = new Map(questions.map((question) => [question.id, question]));

const questionsByScenario = new Map();
for (const question of questions) {
  if (!question.deeper) continue;
  const list = questionsByScenario.get(question.deeper) || [];
  list.push(question);
  questionsByScenario.set(question.deeper, list);
}

export const content = {
  framework,
  method,
  cribs,
  products,
  prepOrder,
  scenarios,
  questions,
  scenarioById,
  questionById,
  questionsByScenario,
};

export const PILLARS = [
  ["trust", "Trust"],
  ["reliability", "Reliability"],
  ["operational-excellence", "Operational excellence"],
  ["resource-cost", "Resource and cost"],
  ["fairness", "Fairness"],
];

export const SKILLS = [
  ["system", "System landscape"],
  ["security", "Security and identity"],
  ["data", "Data"],
  ["solution", "Solution shape"],
  ["integration", "Integration"],
  ["lifecycle", "Delivery lifecycle"],
  ["communication", "Communication"],
];

export const CLUSTERS = [
  ["governance", "Role and governance"],
  ["landscape", "Org and landscape"],
  ["ldv", "Data model and LDV"],
  ["migration", "Migration and master data"],
  ["integration", "Integration"],
  ["security", "Security, sharing, identity"],
  ["solution-shape", "Solution shape"],
  ["data360", "Analytics and Data 360"],
  ["agentforce", "Agentforce"],
  ["gtm", "GTM and SaaS"],
  ["sales", "Sales Cloud"],
  ["service", "Service Cloud"],
  ["revenue", "Revenue Cloud"],
  ["experience", "Experience Cloud"],
  ["ai", "AI"],
  ["scale", "Scale and reliability"],
  ["delivery", "Delivery"],
  ["industry", "Industry clouds"],
  ["fairness", "Fairness and privacy"],
];

export const PRODUCTS = products.map((product) => [product.id, product.name]);

export function label(list, id) {
  return list.find((item) => item[0] === id)?.[1] || id;
}

export default {
  lede:
    "A desk for solution-architect and technical-architect interviews, with extra weight on SaaS go-to-market and on the delivery screens India teams use: migration, release shape, industry data, and an agent that can be evaluated. The product sections teach Sales, Service, Revenue, Experience, Agentforce, and AI as decisions. The scenarios train the design. The question bank trains the follow-up. architect.salesforce.com stays the north star.",
  disclaimer:
    "Prepared from the Salesforce Architecture Center and from themes that recur in current architect interviews, with a product and delivery-screen pass in December 2026. Salesforce CPQ is end of sale, not end of life, as of Salesforce's July 2026 statement. New quote-to-cash investment sits in Revenue Cloud. Certification names are hiring filters; confirm the current path on Trailhead before you plan one. Scenarios and questions are original. Governor limits, license names, and product packaging move; confirm them before you quote a number. This is not official Salesforce material, not a certification dump, and not a prediction of any employer's interview.",
  questionIntro: `There is no official ranked list of architect questions. This bank is a synthesis of what keeps showing up: the [Well-Architected framework](https://architect.salesforce.com/docs/architect/well-architected/guide/patterns-and-anti-patterns.html), the [Agentic Enterprise](https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise.html) guidance, [Data 360 integration patterns](https://architect.salesforce.com/docs/architect/fundamentals/guide/data360_integration_patterns_and_practices.html), and the commercial decisions in a SaaS go-to-market.

Questions are rewritten. Answers are original. A question you can answer with a definition does not belong here. Each one is a scene, a decision, and a pushback. "Standing" means the theme has been in serious loops for years. "2026 shift" means a current pillar, Data 360, Agentforce, or Revenue Cloud trap. Filter by product when you want Sales, Service, Revenue, Experience, Agentforce, or AI on its own.`,
  agenticNote:
    "Agents do not get a separate rulebook. The [Agentic Enterprise overview](https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise.html) is explicit: an agent still lives inside access control, governor limits, monitoring, cost, and equitable treatment. If a design would be unacceptable as Apex, it is unacceptable as an action.",
  studyPath: [
    { href: "#/method", title: "Learn the shape of an answer", detail: "Assumptions, options, decision, pillar trade-off, risk. Ninety seconds, then eight minutes." },
    { href: "#/pillars", title: "Rehearse the five pillars", detail: "Trust, Reliability, Operational Excellence, Resource and Cost, Fairness. Translate the old three-pillar names once, then stop using them as the frame." },
    { href: "#/cribs", title: "Run the decision cribs", detail: "Integration, sharing, large data, identity, Data 360, release shape, industry clouds, agent tools, and what a certification proves." },
    { href: "#/products/gtm", title: "Draw the SaaS GTM boundaries", detail: "Account, subscription, usage, and invoice each have one owner. A trial is not an opportunity. A booking is not an invoice." },
    { href: "#/products", title: "Rehearse the product sections", detail: "Sales, Service, Revenue, Experience, Agentforce, and AI. Decisions and traps, not a feature tour." },
    { href: "#/cribs/release", title: "Run the delivery screens", detail: "Release shape, a CPQ cutover, Financial Services Cloud, Data 360 nouns, and what a certification proves. Confirm product names before you quote them." },
    { href: "#/questions?era=2026", title: "Drill the 2026 shifts", detail: "Agentforce controls, Data 360, and the places the Trust Layer does not save you." },
    { href: "#/questions", title: "Work the question bank", detail: "Hide the answer. Speak. Mark it solid, shaky, or missed." },
    { href: "#/scenarios", title: "Design the scenarios", detail: "Twenty-five minute drills, including the SaaS GTM set, then four capstones you can present." },
  ],
  pillars: [
    {
      id: "trust",
      name: "Trust",
      summary: "Protect people, data, and systems through secure, compliant design.",
      url: "https://architect.salesforce.com/docs/architect/well-architected/guide/trust-overview.html",
      legacy: "Most of the old Secure sub-pillar, plus legal adherence and data residency from Compliant. Ethical use and accessibility moved toward Fairness.",
      principles: [
        "Verify every access request. Network location is not a trust decision.",
        "Start from the most restrictive access and open it for a named business reason.",
        "Layer preventive, detective, and responsive controls.",
        "Put threat modeling in the design, before the build.",
        "Put security in the pipeline and in the platform defaults, not only in a review meeting.",
        "Minimize data, bind it to a purpose, and design the rights workflow.",
        "Make consequential actions attributable.",
        "Design the incident response, and test it.",
      ],
      soundsLike:
        "A strong answer names the control and the layer. Object permission is not record access. Record access is not field access. The Trust Layer is not sharing. An integration user is a privileged identity with an owner, a scope, and an audit trail. You say what you will not trust: the caller, the prompt, the sandbox copy, the connected app that once needed admin.",
      agentic:
        "Agent identity is still identity. Actions run as the running user or as a dedicated agent user, and that choice decides what can leak. The Trust Layer masks and filters data in motion for model calls; it does not decide which records the action may query, and masking of embedded generative features is not the same control as agent action security. Human approval written only as an instruction is advice. A mandatory gate is a workflow checkpoint the agent cannot skip. See the [agentic trust guidance](https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise-trust.html).",
    },
    {
      id: "reliability",
      name: "Reliability",
      summary: "Keep working, and recover on purpose when something fails.",
      url: "https://architect.salesforce.com/docs/architect/well-architected/guide/reliability-overview.html",
      legacy: "The old Reliable sub-pillar. Performance tuning and parts of the data lifecycle also show up under Resource and Cost. Monitoring sits under Operational Excellence.",
      principles: [
        "Bulkify so a spike does not exhaust the transaction.",
        "Assume every dependency fails, including the ones that have been quiet.",
        "Recover from transient failure without a human staring at a log.",
        "Set recovery targets from business impact, not from a copied uptime slogan.",
        "Prove the recovery with a drill.",
      ],
      soundsLike:
        "You separate platform availability from logical recovery. Salesforce can be up while yesterday's bad deploy or bad load is the outage the business feels. You name RPO and RTO in business terms, then you say what a sandbox is not: it is not a hot standby for production data. You put a ceiling on synchronous work and a path around a failed callout.",
      agentic:
        "An agent needs a fallback chain, a timeout the customer can understand, and a way to continue when the model or the external action fails. Retrying a credit-issuing action without an idempotency key is not reliability. It is a duplicate refund.",
    },
    {
      id: "operational-excellence",
      name: "Operational excellence",
      summary: "Observe, automate, and improve how the system actually runs.",
      url: "https://architect.salesforce.com/docs/architect/well-architected/guide/operational-excellence-overview.html",
      legacy: "Most of Intentional, Automated, and Resilient. Strategy and governance live here. Maintainability of the build also appears under Resource and Cost.",
      principles: [
        "Instrument the first release, not the postmortem.",
        "Version operational procedure and configuration.",
        "Share the outcome across delivery, operations, and the business.",
        "Automate the repetitive operational work.",
        "Learn from incidents, near-misses, and the releases that went well.",
      ],
      soundsLike:
        "You talk about source of truth, environment purpose, and who is allowed to deploy. You name what you would detect in the first hour: a sharing change, a failed batch, an agent handing off too often, an API budget crossing a line you chose in advance. You can describe a blameless review without turning it into a tool tour.",
      agentic:
        "Prompts and actions are release artifacts. They have versions, evals, a gradual rollout, a kill switch, and an owner. Model drift and rising handoff rates are operational signals, not a surprise for the next quarterly business review.",
    },
    {
      id: "resource-cost",
      name: "Resource and cost optimization",
      summary: "Spend complexity, licenses, storage, and API capacity on purpose.",
      url: "https://architect.salesforce.com/docs/architect/well-architected/guide/patterns-and-anti-patterns.html",
      legacy: "Most of Composable, plus maintainability, license and storage choices, and the business-value side of automation. Packaging strategy also touches Operational Excellence.",
      principles: [
        "Prefer a standard capability until a requirement truly breaks it.",
        "Separate concerns so a change does not cross every team.",
        "Right-size licenses and add-ons to the work, not to a default bundle.",
        "Treat storage and API calls as a design input.",
        "Record build-versus-buy as a decision with an exit, not as a slogan.",
      ],
      soundsLike:
        "You refuse to quote a price you have not verified. You still make the cost visible: a second org, a point-to-point integration that will be copied ten times, a custom quote engine the business must staff, a full CRM license for a user who only approves. You say what you are optimizing for this year, and what you are explicitly not optimizing.",
      agentic:
        "An agent that fans out into five synchronous callouts to answer one customer question is a cost and reliability decision. Collapse the reads behind one experience API, cache what is stable, and do not ground the prompt with a warehouse dump when a retrieved passage will do.",
    },
    {
      id: "fairness",
      name: "Fairness",
      summary: "Make the system accessible, non-discriminatory, and open to human judgment.",
      url: "https://architect.salesforce.com/docs/architect/well-architected/guide/fairness",
      legacy: "Ethical standards and accessibility from Compliant, plus the equity-relevant parts of Engaging. Legal adherence and residency remain in Trust.",
      principles: [
        "Build with accessible Lightning patterns and test custom UI with assistive technology.",
        "Measure outcomes across groups before and after a model goes live.",
        "Put a human review on consequential predictions, in the workflow.",
        "Use private defaults and field security so sensitive attributes are not casual query material.",
        "Give people a real way to consent, opt out, and still complete the job.",
      ],
      soundsLike:
        "You do not park accessibility in a later phase if the user is a field technician on a phone. You do not call a model fair because the average score looks good. You ask who is under-served, who can see the attributes, who can override the recommendation, and how a person asks for their data to be deleted when it does not all live in one org.",
      agentic:
        "Disclose that the customer is talking to an agent. Give them a path to a person. Do not let a confident answer hide a missing source. Consequential actions stay behind a human checkpoint. The [agentic fairness guidance](https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise-fairness.html) is the page to re-read before an AI interview.",
    },
  ],
  legacy: [
    { from: "Trusted / Secure", to: "Trust", note: "Org, session, and data security, now including agent identity and data exposure." },
    { from: "Trusted / Reliable", to: "Reliability", note: "Availability and scale. Some performance and data-lifecycle choices also sit in Resource and Cost. Monitoring sits in Operational Excellence." },
    { from: "Trusted / Compliant", to: "Fairness and Trust", note: "Ethics, accessibility, and personal rights lean Fairness. Legal adherence and residency stay in Trust." },
    { from: "Easy / Intentional", to: "Operational Excellence", note: "Strategy, prioritization, governance. Readability of the build also belongs to Resource and Cost." },
    { from: "Easy / Automated", to: "Operational Excellence", note: "Process design and data integrity. Query mechanics and ROI show up again under cost." },
    { from: "Easy / Engaging", to: "Fairness", note: "Form-factor equity, cognitive load, and guidance that does not exclude people." },
    { from: "Adaptable / Resilient", to: "Operational Excellence", note: "Lifecycle and incident learning. Disaster recovery is Reliability. A security incident is Trust." },
    { from: "Adaptable / Composable", to: "Resource and Cost", note: "Separation of concerns. Messaging and API management still belong to integration design. Packaging also belongs to delivery." },
  ],
};

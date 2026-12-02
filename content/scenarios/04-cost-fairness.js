export default [
  {
    id: "quote-to-cash",
    order: 19,
    title: "Keep, buy, or rebuild quoting",
    tracks: ["solution"],
    pillars: ["resource-cost", "operational-excellence"],
    skills: ["solution", "communication", "system"],
    products: ["revenue", "gtm"],
    minutes: 25,
    kind: "drill",
    brief: `A manufacturer runs a heavily customized quote engine in Salesforce, built by a partner six years ago. It covers configured products, discount approval, and a PDF. It cannot schedule, it breaks every release, and two people understand it. Revenue Cloud, or the current Salesforce quoting product family, looks closer to the need than it did six years ago, but a fit assessment has not been done. The ERP remains the system of record for price, tax, and the accepted order. The head of sales wants a new engine before the fiscal year. The CFO wants to know why the last engine is being thrown away. You will not quote license prices from memory.`,
    question: "How do you choose, and what must be true of price and the accepted order regardless of the choice?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Build versus buy as an operating decision. The interviewer listens for system of record, exit cost, and whether you bother to assess fit before you fall in love with a rebuild.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `ERP owns list price, tax, and the booked order. Salesforce owns the selling conversation and the approval. A fiscal-year deadline does not include a two-year greenfield. Someone can fund a fit assessment now.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Do the fit assessment against the real quotes, not against the demo. Take twenty quotes that scared the team: configuration, discount bands, multi-currency, a service attachment, an exception the ERP rejected. Score the current Salesforce quoting product on those, including what would still be custom and whether that custom sits in a supported extension point.

Three options stay on the table. Keep and contain: freeze new features in the old engine, wrap it with tests, and integrate price from ERP more cleanly. Adopt the product: replace the spine with the vendor's quote object and approval, keep ERP as the booking system, and budget for the gaps the fit test actually found. Rebuild: only if both of the others fail the twenty quotes and the differentiator is real. A PDF and a discount matrix are not a differentiator.

The decision record names who will run the engine in year three. The old engine's bus factor of two is the strongest argument against "keep" without "contain." It is not, by itself, an argument to rebuild.

Whichever way, the accepted quote crosses to ERP on an external id, idempotently, and ERP's acceptance or rejection comes back as a state on the quote. Salesforce must not be the only place an order exists. Price shown to the seller is either fetched from ERP or labeled with the time it was copied. Do not let a second price master grow inside the quote tool.

The fiscal-year ask is probably "contain plus the five worst defects," or "adopt" if the fit is genuinely close and an implementation partner is not inventing another custom engine inside the product. You decide that after the twenty quotes, not before. Tell the CFO the old engine is not thrown away on taste. It is thrown away if the cost of understanding it exceeds the cost of a supported spine. Tell the head of sales the date does not select the architecture.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Rebuild because the team is tired of the old code.** Fatigue is a signal to assess, not a design.
- **Buy the product and customize it until it resembles the old engine.** You pay for a product and keep the bus factor.
- **Move quoting into the ERP because ERP owns price.** Sellers will not live there. ERP owns the book, not the conversation.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  seller[Seller]
  quote[Quote conversation]
  erp[ERP price and booked order]
  seller --> quote
  erp -->|price| quote
  quote -->|accepted quote external id| erp`,
        body: `The arrow back from ERP is a decision on the quote, not a hope that the PDF was enough.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Resource and cost.** A product license without a fit test is waste. A rebuild without a differentiator is waste. Containment spends less this year and must have a review date.
- **Operational excellence.** Supported objects upgrade. A six-year custom engine does not. Someone still owns the integration either way.
- **Reliability.** Idempotent booking matters more than which quote UI you pick.
- **Trust.** Discount approval stays a workflow with a policy, not a field the seller edits after approval.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The fit assessment will be done on easy quotes and declare victory. First move: lock the twenty hard quotes with sales leadership before any vendor workshop.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `Price and the booked order stay in the ERP. Salesforce owns the conversation and the approval. I will score keep, adopt, and rebuild against the quotes that actually hurt, and I will write down who runs the result in year three. I will not pick a rebuild because the old code feels embarrassing, and I will not pick a product from a demo.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if the product's data model fights the ERP?** That is a point against adopt, scored in the open. Forcing the product is how you rebuild inside a license.

**How do you exit later?** The decision record includes what can be exported: quote lines, approvals, and the external id. If a product cannot export the selling history, that is a cost.

**Can an agent generate the quote?** Only after the spine is understandable. An agent on top of the six-year engine automates a mystery.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Two price books that both think they are master. A PDF as the only integration. Hiding implementation cost so the license looks cheaper than the custom engine.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Resource and cost patterns on build versus buy and architecture decision records, from the [patterns explorer](https://architect.salesforce.com/docs/architect/well-architected/guide/patterns-and-anti-patterns.html). Confirm current Revenue Cloud or CPQ packaging names before you put a product name on a slide.`,
      },
    ],
  },
  {
    id: "license-shape",
    order: 20,
    title: "Sellers, a large service desk, and a much larger partner population",
    tracks: ["solution"],
    pillars: ["resource-cost", "trust"],
    skills: ["solution", "security"],
    minutes: 25,
    kind: "drill",
    brief: `A company plans 2,000 sellers, 8,000 service agents, 400 dispatchers, 50,000 partner technicians who log in a few times a week, and executives who only need dashboards. Someone has proposed "full CRM for everyone so we do not have to think about licenses," and someone else has proposed the cheapest external login for partners with no review of what a technician must update. You do not have a price list in the room. You do have entitlements confusion and a procurement team that will lock the choice for three years.`,
    question: "How do you shape access and entitlements without pretending to remember a price?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `License architecture as a least-privilege and operating-model decision. The failure is a single SKU, or a cheap SKU that cannot do the job and gets supplemented with shadow logins.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Current Salesforce licensing names and login-based versus member-based external models will be confirmed with a licensing specialist and the contract. Your job is the shape. Partner technicians update work they are assigned. They do not need Sales Cloud. Executives are few. Prices will be wrong if you invent them, so you will not.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Group users by the job, then ask what objects they create or change.

Sellers need the sales process and likely a full sales-oriented CRM entitlement. Service agents need the service process; do not give them a seller's license "to keep it simple" if a service entitlement matches the job, and do not give sellers service entitlements for the same reason. Dispatchers are a small, higher-power operations group. Look at whether Field Service or a lighter operations entitlement matches the 400, after you know if they schedule or only view. Executives who only consume dashboards should not be on the same entitlement as a seller who configures quotes. A reader or analytics identity is the shape. Confirm the current name.

Partners: 50,000 named people who log in a few times a week is the classic place a member license and a login-based license diverge. You will not guess which is cheaper. You will write the usage assumption down, ask procurement to price both, and design the security model so it does not depend on a shared user. The technician's permission set is the work order, the asset they are allowed to see, and the labor note. If the cheap entitlement cannot hold a partner role or the sharing model you need, it is not cheap. It is a rework.

Integration users and agent users are in the model explicitly, not borrowed from a spare seller license.

The decision record is a table: persona, what they must do, what they must not do, candidate entitlement, open question for the licensing desk. Procurement locks the commercial option. You do not lock a technical shape that makes partner sharing impossible because a spreadsheet preferred it.

Also design recovery: leavers free the entitlement. A three-year contract that cannot reclaim 50,000 inactive partner users is an operating problem you mention now.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Full CRM for everyone.** Simple to say, expensive to live with, and it widens what a partner or an executive identity can be configured to see.
- **The cheapest external identity without a task analysis.** You will discover too late that the technician cannot be a proper partner user, and someone will share a password.
- **Quoting a price you half remember from a blog.** You will be wrong, and the rest of your design will be discounted with it.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  job[Persona and tasks]
  deny[What they must not do]
  entitle[Candidate entitlement]
  price[Procurement prices the candidates]
  job --> deny
  deny --> entitle
  entitle --> price`,
        body: `Price is last. The things they must not do are part of the shape, not a later security project.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Resource and cost.** Separate entitlements track the work. They cost more administration than one SKU and less waste than 50,000 sellers.
- **Trust.** A partner entitlement that cannot express account scope will be "fixed" with too much access. The license shape and the sharing model are one design.
- **Fairness.** Technicians still need a usable way to finish a job. An entitlement that is so limited they export to spreadsheets fails both cost and privacy.
- **Operational excellence.** Reclaiming unused users is part of the contract conversation now.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Procurement will price a single option and call it the architecture. First move: write the persona table with two candidate entitlements for partners and for executives, so the pricing request is a comparison rather than a rubber stamp.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I will not put everyone on a seller license, and I will not invent a price. I will group people by what they must change and what they must never see, ask for the entitlements that fit those jobs, and make procurement price the real options. Partner sharing that only works with a shared login is not a saving.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if login-based licensing makes a terrible month expensive?** Then the usage assumption was wrong. Cap, monitor, and revisit. Say you want that spike visible in the first quarter, not at renewal.

**Do sandbox users count?** Ask the licensing specialist. Do not guess in the interview. Do say that full-copy sandboxes are not free in operational terms even when the login is included.

**Where do agents sit?** An agent user consumes an entitlement and a permission set. It is a persona on the same table.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A shared partner login to avoid 50,000 identities. Executives with Modify All because a dashboard filter was hard. Hiding integration users from the count.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Resource and cost license patterns in the [patterns explorer](https://architect.salesforce.com/docs/architect/well-architected/guide/patterns-and-anti-patterns.html). The official licensing page or your account team is the price source. This prep desk is not.`,
      },
    ],
  },
  {
    id: "analytics-choice",
    order: 21,
    title: "The executive dashboard that is secretly an operational report",
    tracks: ["solution", "technical"],
    pillars: ["resource-cost", "reliability"],
    skills: ["data", "solution"],
    minutes: 25,
    kind: "drill",
    brief: `Leadership wants one view of revenue, backlog, and customer effort. Today a CRM report on Opportunity times out, a warehouse model is trusted by finance and disliked by sales, and someone has proposed Data 360 plus CRM Analytics plus a new extract. Opportunity is 8 million rows. Case is large. Finance closes in the ERP. Sellers need a Monday list of their at-risk deals, which is not the same question as the board pack.`,
    question: "Where does each question live, and what do you stop building?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Whether you split operational lists from analytical products, and whether Data 360 is a reflex or a decision.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Finance's closed number stays in the ERP or the warehouse that finance already signs. Sales pipeline is Salesforce until it is booked. Customer effort might be a composite. You will not stand up three analytical stacks to avoid choosing.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Put the Monday list back in CRM, selective and mine-or-my-team: open opportunities, a risk flag maintained by a real rule, a date bound. That is a list view or a simple report. It is not a board pack, and it should not query 8 million historical rows.

Put the board's closed revenue where finance already trusts it. Do not re-implement the close in CRM Analytics to win an argument. If the board pack needs pipeline plus closed revenue, the warehouse or the analytical tool that already has both should produce it, with a published definition of "pipeline."

CRM Analytics earns a place if sellers and managers need governed, interactive pipeline analytics inside the CRM workflow and the CRM report cannot carry the grain. It does not also become the finance ledger.

Data 360 earns a place if you must resolve customer identity across cases, orders, and web behavior, or ground an agent on that profile. It is not required to fix a non-selective opportunity report. If identity is the real executive question ("effort by customer," not "sum of cases"), say so and design Data 360 for that. If the question is a sum of opportunities, do not.

Stop building the parallel extract that copies opportunity, case, and ERP into a fourth store "just in case." Every copy needs an owner and a freshness label. Three copies of pipeline is how Monday's meeting argues about whose number is real.

Publish four definitions: pipeline, booked revenue, backlog, customer effort. Each has a system of record and a freshness. The dashboard shows the label. An unlabeled number is the defect the executives are actually angry about.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **One tool for the Monday list and the board pack and the finance close.** Those are different grains and different trust levels.
- **Data 360 because it is current.** Currency is not a requirement.
- **A bigger CRM report.** The grain is wrong.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  seller[Seller Monday list]
  crm[Selective CRM report]
  board[Board pack]
  wh[Finance trusted warehouse]
  effort[Customer effort]
  d360[Data 360 if identity is the question]
  seller --> crm
  board --> wh
  effort --> d360`,
        body: `Three questions, possibly two stores, not four tools by default. Data 360 appears only if effort means a resolved customer.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Resource and cost.** Fewer platforms, clearer numbers. Someone loses a pet extract.
- **Reliability.** The Monday list gets fast because it is small and selective. The board pack can be slower and correct.
- **Trust.** Finance's number is not silently replaced by a CRM formula.
- **Operational excellence.** Definitions have owners. Otherwise the next hire rebuilds the extract.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `"Customer effort" means five different things in the room. First move: make them pick a definition before you pick a platform. If they cannot, you build the Monday list and the board revenue view, and you do not start Data 360 yet.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `The seller needs a selective list. Finance needs its close left alone. The board can combine published definitions. I will add Data 360 only if the question is identity across channels. I will not stand up a new stack to avoid deleting a bad report.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if sales does not trust the warehouse?** Fix the pipeline definition with them. A second model that sales trusts and finance ignores is the current problem.

**Can CRM Analytics read the warehouse?** Sometimes, depending on current connectors. Confirm before you promise. The architecture point is the system of record, not the chart control.

**Where does an agent read the number?** From the same published definition, with the freshness label in the answer. An agent must not invent a third pipeline.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A dashboard with no as-of time. Row-level security ignored because the extract used an admin connection. Building all three tools in a pilot so nobody has to decide.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `The data-platform crib and [Data 360 integration patterns](https://architect.salesforce.com/docs/architect/fundamentals/guide/data360_integration_patterns_and_practices.html). Resource and cost: do not spend a platform on a query-design bug.`,
      },
    ],
  },
  {
    id: "twelve-year-org",
    order: 22,
    title: "What to do with a twelve-year-old org",
    tracks: ["solution", "technical"],
    pillars: ["resource-cost", "operational-excellence", "reliability"],
    skills: ["solution", "lifecycle", "communication"],
    minutes: 25,
    kind: "drill",
    brief: `The org is twelve years old. There are unused objects, four account models, hard-coded ids, integrations nobody can diagram, and a release that takes six weeks of manual regression. A new CIO wants a "greenfield org by next year" or, alternatively, "no more investment in the old one." The business still sells and serves every day on this org. You have a year and a team that also has to ship a new partner process.`,
    question: "What do you contain, what do you replace, and what do you refuse to greenfield?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Technical debt as a portfolio. Greenfield is sometimes right and often a way to avoid naming the debt. The interviewer wants a sequence.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Customers, history, and integrations have to move if you greenfield. The business will not pause for a year. One new partner process must ship. You can fund discovery of the integration list.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Refuse a big-bang greenfield as the default. A new org next year means migrating identity, history, integrations, and behavior you do not understand, while the old org keeps changing. That program fails in the last mile or runs both orgs forever.

Contain first. Draw the integration inventory and the four account models. Pick the account model that matches how people actually sell. Stop creating new custom account-like objects. New work uses the chosen model and an anti-corruption layer toward the old ones: a defined mapping, not a new fifth model.

Replace the release path before you replace the org. A six-week manual regression is why every change feels like a rewrite. Source control, a pipeline, and a risk-based test around partner and order flows will do more for next year's pace than a new org id.

Replace a slice only where the code is actively harmful: an integration that can double-book, an automation knot on the object the partner process must touch. Extract that slice, rewrite it, leave the quiet legacy alone. Unused objects are hidden and scheduled for retirement after you prove nothing reads them. Hard-coded ids become configuration when you touch the code, not as a standalone shrine project.

The partner process ships on the contained model. It is the forcing function. If it cannot be done without the greenfield, say why in specifics: residency, a broken multi-brand model, or an AppExchange product that cannot be upgraded in place. "It is old" is not a reason.

Give the CIO a debt register with three columns: contain, replace this year, leave until it changes. Each row has a cost of delay. Investment in the old org is investment in the business's only production system. "No more investment" means no more partner process. Make that sentence visible.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Greenfield next year as a strategy with no inventory.** Hope, scheduled.
- **Freeze the old org and build the partner process in spreadsheets.** Shadow systems are a third architecture.
- **Boil the ocean on all hard-coded ids before any feature.** The partner process will not wait, and many ids are in dead code.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  newWork[New partner process]
  chosen[Chosen account model]
  old[Old models behind a mapping]
  pipe[Pipeline and risk based tests]
  newWork --> chosen
  chosen --> old
  newWork --> pipe`,
        body: `New work hits the chosen model and the new release path. Old models are mapped, not copied forward.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Resource and cost.** Containment spends this year's team on the path you will still be on. Greenfield spends it on a parallel estate.
- **Operational excellence.** The pipeline is the non-negotiable replace. A new org with the same manual regression is the same debt in a new id.
- **Reliability.** You touch the dangerous integration on purpose. You do not refactor calm code in the same window.
- **Trust.** Hiding old objects is not the same as securing them. If they still hold personal data, retention and access still apply.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The "unused" object is the one a nightly ERP job uses. First move: an access and reference inventory, including integrations and reports, before anything is deleted or hidden from support users who may still need it.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I will not greenfield a twelve-year-old business in a year while it is still selling. I will choose one account model, put new work on it, fix the release path, and replace the integrations that can hurt customers. A greenfield is on the table only if a constraint the current org cannot meet shows up in that inventory.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**When is greenfield actually right?** A divestiture, a residency wall, or a package you cannot upgrade and cannot live without. Even then, migrate in slices with a customer key, not a cutover weekend of everything.

**How do you explain this to a CIO who has done greenfield ERP?** Salesforce metadata is entangled with live process and citizen automation. The analogy is a city, not a database refresh. You still owe them a retirement list so containment is not drift.

**What does the team stop doing?** New account-like objects, production edits, and a regression script that grows every sprint. Those are the taxes.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A second org "for the new experience" that writes back to all four account models. Deleting objects to look clean without a reference check. Calling the mapping layer a platform so it becomes a fifth product.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Resource and cost maintainability patterns, and [operational excellence](https://architect.salesforce.com/docs/architect/well-architected/guide/operational-excellence-overview.html) for the release path. Debt without an owner is just archaeology.`,
      },
    ],
  },
  {
    id: "storage-api-growth",
    order: 23,
    title: "Storage is growing, and so is the polling",
    tracks: ["technical", "solution"],
    pillars: ["resource-cost", "reliability"],
    skills: ["integration", "data"],
    minutes: 25,
    kind: "drill",
    brief: `API usage alarms fire mid-morning because five external systems poll Salesforce hourly for changes, and a mobile app chatters one-record queries. Data storage is climbing on attachments and on a custom log object that keeps every integration payload forever. A vendor has proposed a larger entitlement and a new middleware. The architect on the account has not yet looked at which calls are wasted. Finance wants a number. You can talk shape and waste. You will confirm prices and limits rather than invent them.`,
    question: "What do you change in the design before you ask to buy a bigger ceiling?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Cost as architecture. Buying a ceiling is sometimes necessary and often a way to avoid CDC, retention, and file storage decisions.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Most of the polled objects change far less often than hourly for a given row. Payloads in the log object are debugging, not a legal record. Attachments include files that belong in a DMS or in lower-cost file storage. You will look at Event Log or API usage by client id before you recommend a purchase. Confirm current CDC, Bulk, and file-storage options.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Measure a week by connected app and by object. You will usually see the pollers.

Replace polling for changed Salesforce data with Change Data Capture or a platform event where the consumer can subscribe, or with a bulk delta if the consumer is a warehouse that wants an hourly file anyway. An hourly file of changes is honest. An hourly query of every account to find the three that changed is the waste. Keep a slow reconciliation poll if you must, daily or weekly, not as the primary path.

The mobile app gets a composite or a purpose-built API that returns the screen in one call, with caching on reference data. One-record chatter from the home screen is a design defect, not a capacity plan.

The log object gets a retention period measured in days, and the payload is redacted. If you need forensics, keep the key, the status, and a pointer, not the full body of every success. Success logs at debug volume are why storage alarms arrive beside API alarms.

Files move according to the document decision: transient inbound files do not sit on the record forever. Long-lived documents go to the store you actually want to retain, with Salesforce holding the link where the user works.

After that design, buy a higher API or storage entitlement only for the residual: a real spike, a product that cannot subscribe, a retention law that forces you to keep bodies. Finance gets a before-and-after of call volume and gigabytes, plus the residual purchase. Middleware is justified if it gives you the subscription, the throttle, and the delta in one place you can operate. It is not justified if it will poll on your behalf.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Buy the ceiling first because the alarm is red.** You will be red again at a higher price.
- **A new middleware that still polls hourly.** Same design, extra hop.
- **Delete attachments in production without a retention rule.** You might destroy the contract file while hunting the log file.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  crm[Salesforce]
  cdc[Change events or hourly delta]
  app[Mobile composite API]
  logs[Short retention status logs]
  consumers[External systems]
  crm --> cdc
  cdc --> consumers
  crm --> app
  crm --> logs`,
        body: `Consumers learn about changes. They do not ask every hour whether anything happened.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Resource and cost.** Subscription and retention beat a larger ceiling. Consumers must change. That is the real cost.
- **Reliability.** Events can be missed. Keep the slow reconciliation so CDC is not a single point of silent loss. Say the replay window you verified.
- **Trust.** Payloads often contain customer data. Shorter retention is a privacy control as well as a storage control.
- **Operational excellence.** Usage by client id is the operating signal. An alarm with no client id is how the vendor sold the ceiling.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `A consumer cannot take events and their vendor will not change this year. First move: move that one consumer to a bulk nightly delta you control, and stop them querying the full object. Then spend political capital on the worst poller, not on all five at once.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I want a week of usage by client before I buy anything. The design change is to stop polling for courage, to stop storing successful payloads forever, and to give the mobile app one call per screen. Then we buy capacity for what is left. A larger ceiling on the same poll is a subscription to the same bug.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if CDC does not include the object you care about?** Confirm current CDC object coverage. If it is not covered, a selective delta query by SystemModstamp is the pattern, watermarked, indexed, and not "select every row."

**How long do you keep logs?** Agree with security and the business. Operational debug is days. A legal hold is a different, named store. Do not let debug become the archive.

**Does zero-copy change this?** It can remove a copy into Data 360 or the warehouse. It does not fix a mobile app that chatters. Different waste.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Polling inside a trigger. Logging the payload with the access token still in the header. A middleware project whose first flow is the old poll.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Storage and API cost patterns are in the Architecture Center's resource-and-cost guidance, reached from the [patterns explorer](https://architect.salesforce.com/docs/architect/well-architected/guide/patterns-and-anti-patterns.html). Confirm current CDC allocations and replay windows before you promise them.`,
      },
    ],
  },
  {
    id: "field-a11y",
    order: 24,
    title: "The field technician cannot use the app that was built for them",
    tracks: ["solution", "technical"],
    pillars: ["fairness", "operational-excellence"],
    skills: ["solution", "communication"],
    minutes: 25,
    kind: "drill",
    brief: `A custom mobile experience for field technicians was built as a set of Lightning web components because the standard Field Service mobile "did not match the brand." It fails keyboard use, screen readers cannot tell which job is selected, contrast is a pale brand yellow, and offline was descoped. Technicians in bright sun and technicians who use assistive technology are working from paper again. The program has one sprint before rollout. Brand wants the yellow kept. Operations wants the paper gone.`,
    question: "What do you change in the sprint, and what standard do you put back on the table?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Fairness as a shipping requirement. The interviewer wants SLDS and a standard mobile path considered before a heroic custom fix, plus an honest one-sprint cut.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `WCAG 2.2 AA is the bar you will cite, matching current Salesforce architect guidance, and you will confirm the current standard rather than freezing a version number forever. Some technicians use keyboards and screen readers. Offline is a job requirement if the site has no signal. One sprint cannot rebuild the product. It can stop a harmful rollout.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Re-open the standard Field Service mobile, or the current Salesforce mobile for the job, as the primary path. "Brand" is not a reason to leave the accessible components. If a gap is real, write it down as a gap: a missing data field, a missing offline step. If the gap is color, you do not build a second app.

For the custom screens you truly keep, the sprint is remediation, not features. Use SLDS and base components, visible labels, focus order, contrast that passes, and a selected state that is not only color. Test with a keyboard and one screen reader on the two critical tasks: accept a job, capture completion. If those two tasks fail, rollout of the custom UI stops. Paper is not the long-term design. Shipping an unusable app and calling the paper a training issue is worse.

Offline: if the standard app already queues the completion, adopt it and delete the custom offline descoping decision. If you keep custom, you do not pretend one sprint invents a sync engine. Technicians without signal stay on the standard offline path.

Brand yellow can remain in a header that is not the only way information is conveyed. It cannot be the text color. Say that as a design constraint, not as a matter of taste.

The operating change: accessibility of the two critical tasks is a release gate, with a technician who uses assistive technology in the test, or a trained tester with the actual tools if that coworker is not available. Do not ask the only disabled employee to be the QA department without time and authority.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Ship and patch accessibility later.** Later is paper and a possible legal and human problem. The sprint is the later you already postponed.
- **A fully custom native app starting this sprint.** Not a one-sprint decision.
- **Training technicians to work around unlabeled buttons.** The interface is wrong, not the person.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  task[Accept job and complete job]
  std[Standard mobile if it covers the task]
  custom[Custom only for a real gap]
  gate[Keyboard and screen reader gate]
  task --> std
  task --> custom
  std --> gate
  custom --> gate`,
        body: `Both paths face the same gate. Standard is the default, not the fallback you mention and ignore.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Fairness.** Brand purity gives way on contrast and on "custom means better." The technician's task is the product.
- **Operational excellence.** A gate slows the rollout. An unusable rollout does not actually speed operations, because paper remains.
- **Resource and cost.** Deleting custom screens saves the next year of keeping a fake mobile client.
- **Reliability.** Standard offline sync is boring and already operated. A custom sync written under pressure will lose completions.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The standard app really is missing a regulated capture field, and someone will discover that after you recommend it. First move: put the two tasks and the required fields in a one-page fit check this week, with a technician, before you defend the rebuild in the steering meeting.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I would rather roll out the standard mobile than a branded screen a screen reader cannot use. This sprint is a gate on the two real tasks, contrast that is not only yellow, and offline that already exists if we stop descoping it. I will customize where the standard product cannot capture a required field, not where the logo is the wrong shade.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if brand has contractual control of color?** Then the contract and the accessibility bar need the same owner. Text still has to meet contrast. Decorative yellow can stay.

**Is SLDS enough by itself?** It is the starting point, not a certificate. Custom markup and canvas still need a test. Say that so you do not sound like a brochure.

**What about desktop dispatchers?** Different surface, same gate if they share components. Do not assume a phone bug is only a phone bug.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Placeholder text as the only label. A click target that is only a div. "We will add aria later" with no later in the plan. Testing only on the designer's laptop on wifi.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Fairness](https://architect.salesforce.com/docs/architect/well-architected/guide/fairness) on Lightning accessibility patterns and WCAG. Confirm the current WCAG version cited by Salesforce before you write it into a policy.`,
      },
    ],
  },
  {
    id: "nba-region-bias",
    order: 25,
    title: "Next-best action keeps skipping a region",
    tracks: ["solution", "technical"],
    pillars: ["fairness", "trust", "operational-excellence"],
    skills: ["solution", "data", "communication"],
    minutes: 25,
    kind: "drill",
    brief: `A next-best-action model recommends which delinquent accounts collectors should call first. It was trained on last year's successful contacts. Collectors in one rural region are getting almost no recommendations, and their recovery numbers are now worse, which will be used to retrain the model. The region has fewer mobile numbers and more customers who prefer evening calls. A vendor says the model is fair because overall recovery went up. Compliance wants to know who approved the target variable. Nobody did, in writing.`,
    question: "What do you change in the decision system, not only in the model?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Fairness as an architectural control: target definition, human oversight, data you refuse to use, and a feedback loop that does not punish the people the model already ignores.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `You are not the data scientist who will retrain the model this week. You are responsible for where the recommendation sits in the process and what it is allowed to optimize. Geography and "successful contact" may be standing in for language, infrastructure, or poverty. You will not invent a statistical fairness proof in the interview. You will design the governance around the decision.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Stop the automatic retraining on "recovery under this policy" until someone owns the target. Overall recovery going up while a region is starved is not a fairness result. It can be the model concentrating effort where contact was already easy.

Separate the recommendation from the work assignment. Collectors still receive a book of accounts by policy: region coverage, regulatory promises, and a minimum service level for the rural book. The model may order work inside a book. It may not delete a region from the book. That is a workflow rule, not a prompt.

Write down the target: are you optimizing money collected, promises kept, or contacts made? Those are different, and only one of them should be chosen by compliance and the business together. Exclude attributes that are not a legitimate part of that decision. A missing mobile number can be a contact-channel fact. It must not become a silent proxy that drops a region. Do not feed the model's own past neglect back in as "this region does not recover." That loop is the defect.

Give collectors and team leads an override that is logged and reviewed, and a way to record "called, no mobile, evening preferred" so the next design sees the channel gap as a channel gap. A human review looks at recommendation rates and outcomes by region before each retrain. If a region falls below the service level, the model does not get to call that efficient.

Disparate impact is something you measure and explain. You do not claim demographic parity you have not defined. If you do not have a responsible way to analyze a protected attribute, say that, and still look at the regional outcome in front of you. The regional gap is already an operational fact.

Customer-facing use of this score, if any, needs a path to a person. A collector's queue is consequential for the customer. An automated adverse action without a review is out of scope until compliance designs it. Do not quietly add it because the score exists.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Turn the model off forever and go back to unsorted lists.** You can keep a constrained ranker. The unconstrained one is the problem.
- **Add region as a feature so the model "knows."** You may just teach it to prefer the cities more explicitly.
- **A fairness slide with no change to assignment.** The rural book is still empty.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  policy[Policy assigns a book including the region]
  model[Model orders inside the book]
  human[Logged override]
  review[Outcome by region before retrain]
  policy --> model
  model --> human
  human --> review
  review --> model`,
        body: `The model does not assign the book. The review sits on the retrain, not in a quarterly poster.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Fairness.** Overall recovery may dip when effort returns to the rural book. That is a business trade you make visible.
- **Trust.** The target variable now has an approver. The log of overrides is personal data too. Protect it.
- **Operational excellence.** A retrain gate slows the vendor. It also stops a self-reinforcing failure.
- **Resource and cost.** Evening channels and missing numbers may need a process spend, not a model spend. Say so if the data says the gap is the channel.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Someone will keep retraining in a shadow notebook. First move: turn off the automated retrain job and require the regional report as an input to the change. If you cannot turn it off, you do not operate the model.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I would keep a ranker inside a book the policy assigns, including that region. I would not let last year's easy contacts decide who deserves a call, and I would not retrain on the damage the policy just caused. Overall recovery is not a fairness metric. An approved target, a service level, and a human override are.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if the region is small and the statistics are noisy?** Then you do not overfit a fix. You still hold a minimum contact standard. Noise is a reason to be humble, not a reason to ignore a collapsed queue.

**Can an agent call the list automatically?** Not this cycle. You do not automate a contested decision. A person places the call.

**What do you tell the vendor?** The optimization target and the constraint are yours. Their model is a component. A component does not get to define fairness as "the average went up."`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Removing the rural accounts from training "so the accuracy improves." Hiding the regional chart because it complicates the steering deck. Using the override log to punish collectors who served the skipped region.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Fairness](https://architect.salesforce.com/docs/architect/well-architected/guide/fairness) on bias monitoring, human review of consequential predictions, and not granting casual access to sensitive attributes. Confirm current model-governance products rather than naming a checkbox from an old demo.`,
      },
    ],
  },
  {
    id: "delete-my-data",
    order: 26,
    title: "Delete my data, in four systems",
    tracks: ["solution", "technical"],
    pillars: ["fairness", "trust", "operational-excellence"],
    skills: ["data", "integration", "security"],
    minutes: 25,
    kind: "drill",
    brief: `A customer invokes a deletion right. Their identity appears in Sales and Service Cloud, in a marketing platform, in Data 360 as a unified profile fed by web events, and in an ERP as a billing contact on invoices that finance must retain. Copies also exist in a full sandbox refreshed last month, a weekly warehouse snapshot, and an agent's conversation log. The privacy office gives you 30 days and a policy: delete what you do not need, retain what the law requires, and be able to explain which is which. There is no inventory.`,
    question: "Design the rights workflow. What do you delete, what do you keep, and what do you tell the customer?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Privacy as a cross-system workflow. The interviewer does not want "we set a deleted flag in Salesforce" and they do not want you to promise that invoices disappear.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Counsel owns the legal basis. You own the system design that can carry out a decision. Invoices and tax records are likely to be retained and minimized rather than destroyed. Marketing consent is not the same store as the ERP contact. Sandboxes and backups are in scope even though they are inconvenient. You will not quote a statute as if you were counsel.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Build one request record in a system the privacy office works in. It has the identity keys you were able to match, the systems in scope, the lawful decision per data class, and the evidence of completion. Do not let each platform interpret the email independently.

Classes, decided with counsel and then encoded:

- **Delete or fully anonymize:** marketing profile, web identifiers used only for engagement, CRM leads and cases that have no remaining duty, agent transcripts used only for service improvement, the unified profile's engagement attributes.
- **Minimize and retain:** ERP invoices keep the financial record and lose the direct marketing attributes. The billing contact becomes the minimum finance needs. You do not destroy the ledger because a marketing preference changed.
- **Suppress going forward:** a retention list, carefully governed, so the next web event does not recreate the profile you just deleted. Deletion without suppression is a 31-day resurrection.
- **Copies:** sandbox refresh policy must exclude or mask people on an open request. Warehouse snapshots get a delete or a crypto-shred of the key on their cycle, and you tell the customer the copy dies on that cycle if counsel agrees that is the honest answer. Backups expire. You do not pretend to surgically edit every tape overnight unless you actually can.

Data 360 is not done when CRM is done. The identity resolution graph can rejoin a deleted person to a new event. The request has to hit the profile, the related identifiers, and the activation targets that push segments to marketing.

The customer letter, drafted by privacy and made true by your design, says what was deleted, what was kept and why, and how long a backup may still hold a copy. An architect who promises "all systems, tonight, including backups and invoices" is writing a letter legal cannot send.

Thirty days is enough to execute a request manually across four systems the first time and to start the inventory. It is not enough to pretend you already have an automated privacy platform. Build the inventory and the request object now. Automate the repeats. The first customer should not wait for the perfect product, and the tenth customer should not be a spreadsheet.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **A checkbox on Contact.** The other three systems never hear about it.
- **Delete the ERP customer and break the invoice.** Counsel will not thank you, and neither will the next audit.
- **Ignore sandboxes because they are not production.** They are copies of the person.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  request[Privacy request]
  classes[Decision per data class]
  crm[CRM and agent logs]
  d360[Data 360 and marketing]
  erp[ERP minimize and retain]
  copies[Sandbox warehouse backup cycle]
  request --> classes
  classes --> crm
  classes --> d360
  classes --> erp
  classes --> copies`,
        body: `One request, different outcomes, evidence on the way back. Suppression stops the graph from rebuilding the person.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Fairness.** The person gets a real outcome and an honest limit. A false "deleted everywhere" is worse than a precise letter.
- **Trust.** Retention of invoices is a legal control. Unbounded "just in case" copies are not.
- **Operational excellence.** The inventory is the asset. Without it every request is a project.
- **Resource and cost.** Manual first, automated second. A privacy vendor can help later. It cannot invent the data classes for you this week.
- **Reliability.** Suppression must survive the next ingest batch or the deletion is a brief story.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Identity resolution will match the person to a household and delete the wrong related party, or fail to match a second email and leave a profile alive. First move: a reviewed match of identifiers for this request, with a human confirm, before any bulk delete job exists.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `One request, a decision per class, delete the engagement data, minimize the ledger, suppress the identifiers so the profile does not grow back, and tell the truth about backups. I will not flip a contact flag and call the right honored. I also will not delete an invoice because it is easier to explain.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What about the agent vendor's model retention?** Zero-retention terms, if they apply to that feature, are part of the answer. Confirm they apply to agents and not only to a subset of generative features. If a transcript was stored in your org, you still own that copy.

**Can the customer be forgotten and still log a new case?** Yes. Suppression is not a ban on being a customer. A new, freely given interaction can create a new, minimal record. It must not resurrect the deleted history.

**Who signs the letter?** Privacy. You sign the evidence pack that makes the letter true.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A recycle-bin delete that a weekly integration undeletes. Keeping the unified profile "for analytics" after the request. Emailing a full data dump to a personal mailbox to prove you deleted it.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Fairness](https://architect.salesforce.com/docs/architect/well-architected/guide/fairness) on consent and rights, and [Trust](https://architect.salesforce.com/docs/architect/well-architected/guide/trust-overview.html) on minimization and purpose. Legal interpretation stays with counsel.`,
      },
    ],
  },
];

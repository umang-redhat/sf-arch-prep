export default [
  {
    id: "equipment-manufacturer",
    order: 33,
    title: "Capstone: equipment manufacturer",
    tracks: ["solution", "technical"],
    pillars: ["trust", "reliability", "operational-excellence", "resource-cost"],
    skills: ["system", "security", "integration", "solution", "communication"],
    minutes: 45,
    kind: "capstone",
    brief: `Helio Machines builds packaging equipment. They sell direct and through 400 distributors. Installed base is about 180,000 machines, some twenty years old. Service is phone, email, and a hope. Parts are mastered in the ERP. Contracts and entitlements are in spreadsheets. A telemetry vendor can publish machine events, but only a third of the fleet is connected, and the events are noisy.

They want Salesforce to run sales, service, field service, and a partner portal. Distributors must see their own customers and must not see each other's prices or labor cost. Technicians work in plants with bad signal. Leadership wants an agent that tells a customer the part number. The ERP stays the system of record for inventory, price, and the invoice. You have a board, not a weekend.`,
    question: "Present a target architecture and the first release. Defend the boundaries.",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `A full solution and technical story: landscape, sharing, integration, offline, and an agent that is not allowed to invent a part number. Communication is scored by whether you can leave details for the Q&A.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `One org unless a residency fact appears. ERP owns price, inventory, and invoice. Salesforce owns the customer relationship, the case, the work order, and the entitlement you are about to make real. Telemetry is advisory until the data is trustworthy. The agent may identify a likely part and a person must confirm before an order.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `One org. Sales for the direct motion and for distributor pipeline that Helio is allowed to see. Service for cases and entitlements, which you promote out of spreadsheets into a real entitlement object tied to the installed asset. Field Service for work orders once entitlements are trustworthy enough to schedule against. Partner Experience for named distributor users, private commercial data, labor cost hidden by field security.

The asset is the spine. It carries the serial, the distributor relationship, the entitlement, and the external ids into ERP. Do not create a second equipment object because the telemetry vendor has one.

ERP integration: product and price as a delta into the sellable catalog; inventory checked synchronously only when someone is about to promise a part; invoices remain in ERP; the case stores the order id. One writer for price. Middleware only if you already have it or the number of flows justifies it. Start with a small number of well-owned interfaces, not a bus diagram with twelve arrows you will not build.

Telemetry: land events outside the case object, attach a summarized health signal to the asset, and create a case only on a rule a service owner wrote. Do not open a case per noisy event. The unconnected two thirds of the fleet still need service. The agent and the process must work with no telemetry.

The agent: grounded on the asset, the entitled parts list, and approved knowledge. It runs as an agent user that can see only this customer's asset. It proposes a part. Ordering is a workflow that checks inventory and entitlement and does not trust the model's part number unless it is in the returned list. Human confirmation for anything that ships. Offline technicians use Field Service mobile with a client id on completion.

First release is not all of that. First release: asset, entitlement for the top contracts, case, distributor access for the top fifty partners, price read model, and no agent. Second: field service for one region. Third: telemetry summaries and a narrow agent on the connected fleet, with evals. Say this sequence out loud so the board does not think you will boil the ocean.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **A second org for distributors.** Splits the asset, which is the only spine you have.
- **An agent that orders parts in release one.** You do not yet have entitlements or clean parts.
- **Cases created from raw telemetry.** You will bury the contact center and teach everyone to ignore Salesforce.
- **Experience Cloud as the technician offline client.** Wrong tool. Field Service mobile is the client.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  dist[Distributor]
  tech[Technician]
  exp[Partner experience]
  crm[Sales Service Field Service]
  asset[Asset and entitlement]
  erp[ERP price inventory invoice]
  telem[Telemetry summary]
  dist --> exp
  tech --> crm
  exp --> asset
  crm --> asset
  erp --> asset
  telem --> asset`,
        body: `The asset is the center. ERP and telemetry feed it. They do not replace it.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Trust.** Private partner access and an agent that cannot see another customer's machine. You spend more time on sharing tests.
- **Reliability.** Offline completions and a noisy telemetry feed are contained. You do not promise real-time inventory on every screen.
- **Operational excellence.** Three releases with a kill switch on the agent. Leadership waits for the demo they wanted first.
- **Resource and cost.** You adopt Field Service and a real entitlement instead of building both. You do not integrate every ERP table.
- **Fairness.** A technician in a basement and a distributor both have a path that works. The agent discloses itself and does not block the phone channel.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The installed base in spreadsheets will not match ERP serials. First move: a match trial on 500 machines before you design the pretty portal. If you cannot match serials, the asset spine is a fiction and every later decision slips.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `Eight minutes: the business outcome is entitled service on a known machine. The landscape is one org, ERP for money and stock, telemetry as a signal not a case factory. The diagram is the asset in the middle. Security is private commercial data and named partners. First release is asset, entitlement, case, and fifty partners. The agent waits until the part list is real, and even then it proposes rather than ships. The risk I want you to push on is serial match quality. I will stop there.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**Why not multi-org for the distributors?** Because the machine's identity must be singular. Sharing can express distributor scope. A second org cannot, without a hub you have not funded.

**What if telemetry is the CEO's favorite slide?** It ships as a summary in release three, behind a rule. I will not let a favorite slide define the case model.

**How do you test partner isolation?** Two distributor personas, each other's price, each other's labor, the asset they do not service, and an admin test that is not the only test.

**Who owns price when a distributor negotiates?** Helio's price master stays in ERP. A negotiated concession is an agreement record with one writer, shared only with that distributor.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `One integration user that owns all assets. An agent with a free-text "order this" action. Building a custom asset object beside the standard one because the demo data model looked different.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Use the five pillar pages and the integration, sharing, agent, and org-strategy cribs. This capstone is those cribs in one company. Confirm Field Service, Experience Cloud, and Agentforce product boundaries before you present it as a proposal rather than as practice.`,
      },
    ],
  },
  {
    id: "wholesale-digital",
    order: 34,
    title: "Capstone: wholesaler opens a direct channel",
    tracks: ["solution", "technical"],
    pillars: ["reliability", "trust", "resource-cost", "fairness"],
    skills: ["system", "integration", "solution", "communication"],
    minutes: 45,
    kind: "capstone",
    brief: `Northline distributes food service goods to restaurants through sales reps and a phone desk. The ERP is the order book, the inventory, and the invoice. They want a direct digital channel for smaller restaurants, plus the existing rep relationship for large accounts. Large accounts are afraid the website will undercut their negotiated price. A promotion week can multiply orders by ten. Credit limits live in the ERP. Delivery slots are finite. There is no middleware team, there is one integration developer, and finance will not let Salesforce become a second order book.`,
    question: "Design the channel, the price boundary, and the peak-week path. What do you refuse to duplicate?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `System of engagement versus system of record under commercial pressure. Peak reliability and a politically hot price boundary.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `ERP remains the only booked order. The digital channel is Salesforce-shaped experience plus CRM for the relationship. Negotiated price and web price can differ only by a rule finance signs. You will not hire a middleware department in this program. You can use a small, operable integration tier if it is one service the one developer can run, or you keep the number of call patterns tiny.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Salesforce holds the account, the contact, the rep relationship, the case, and the digital storefront conversation. The ERP holds product availability, credit, the order, the invoice, and the negotiated price list. The website never stores a shadow order as Confirmed. It stores a request with an idempotency key and shows pending until the ERP accepts.

Price boundary: large-account users authenticate and see their contracted price, which is read from ERP at quote time or from a short-lived cache labeled with its age. Everyone else sees the public price. The public price is not a worse copy hidden in a Salesforce price book that drifts. If you cache, you reconcile. A large account logging into the web must not be able to check out at the public price by using a second browser. Identity decides the price, not which site they typed.

Credit and inventory are ERP checks inside the orchestration, parallel where possible, outside the Salesforce transaction. Delivery slot is a finite resource. Reserve it in the same orchestration or show it as unavailable. Do not confirm a slot in Salesforce that ERP does not know.

Peak week: pending requests, a circuit breaker, cached availability only as a hint, and the authoritative check before commit. No callouts from triggers. The one developer gets a single orchestration with a dead-letter queue, not eight point-to-point Apex callouts.

Reps keep their console. A direct order on a large account notifies the rep. It does not create a second account. Matching is on the legal customer id the ERP already has.

First release: existing large accounts can reorder online at their contracted price, with ERP confirmation. That disarms the political fear. Second: open the public price to new small restaurants. Doing it backwards starts a channel conflict and teaches the wrong lessons about identity.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Salesforce as the order book of record.** Finance said no, and they are right to keep one ledger.
- **A separate org for the web.** Two accounts for the same restaurant within the year.
- **Public and negotiated price both editable in Salesforce.** Two masters. The undercut will be a bug, then a scandal.
- **Real-time everything, including invoices.** The invoice can arrive by delta. The commitment cannot.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  buyer[Restaurant user]
  web[Salesforce experience]
  req[Pending request and key]
  orch[One orchestration]
  erp[ERP price credit stock order]
  rep[Rep on large accounts]
  buyer --> web
  web --> req
  req --> orch
  orch --> erp
  erp --> web
  web --> rep`,
        body: `Confirmed means the ERP said yes. The rep hears about it. The rep does not re-key it.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Reliability.** Pending confirmation is less magical than a fake instant order. Peak week survives.
- **Trust.** Price follows identity. A shared cafe login would leak a contracted price. Named users for large accounts.
- **Resource and cost.** One orchestration, not a platform program. You spend the developer's time on the key and the price check.
- **Fairness.** Small restaurants get a channel that is not "call and hope." Large accounts are not quietly undercut. Those are both requirements.
- **Operational excellence.** Dead letters have an owner, the one team, during the promotion. Name them before the week.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The ERP cannot idempotently accept an order. First move: one replay test. If it fails, the promotion does not include automatic retry. I would rather slow the peak than double-ship food.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `Salesforce is the relationship and the request. ERP is the order. Price follows who you are, not which website you opened. The first release lets existing accounts reorder at their contracted price so we prove identity and confirmation before we open a public channel. Peak week uses a pending state and a breaker. I will not create a second order book to make the demo smoother.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**Where do cases and credits live?** Cases in Salesforce. Credits that change the invoice are ERP transactions with the same idempotency discipline. An agent may draft them later. It does not post them in release one.

**What if the one developer leaves?** The orchestration has to be small enough to hand over. This is an argument against a clever framework, not for hiring a bus you cannot staff.

**Can Data 360 pick recommendations for the cafe?** Later, from order history the ERP still owns. Not a prerequisite for taking the order.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Guest checkout that creates a new Account per order. Caching negotiated prices in the browser. Marking the Salesforce request Closed Won when the ERP call times out.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Reliability and the integration crib. Resource and cost: do not duplicate the ledger. Trust: price is confidential between the large account and the company.`,
      },
    ],
  },
  {
    id: "insurer-multicountry",
    order: 35,
    title: "Capstone: multi-country insurer",
    tracks: ["solution", "technical"],
    pillars: ["trust", "reliability", "fairness", "operational-excellence"],
    skills: ["system", "security", "solution", "communication"],
    minutes: 45,
    kind: "capstone",
    brief: `An insurer sells personal lines in six countries. Two countries say policy and claims data must stay in-region. The others can share a region. Today there are three Salesforce orgs and a fourth legacy claims system in one country. Agents want a copilot that summarizes a claim and drafts a customer letter. Complaints are rising because customers get a different answer in the app and on the phone. The group CIO wants one org "to simplify AI." The local compliance officers do not report to the CIO. You are not counsel.`,
    question: "Recommend an org and data-residency landscape, and the narrowest agent you would allow.",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Residency, org strategy, and agent scope in a regulated business. The trap is one org for the AI demo, or one org per country out of habit.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `You will confirm current Hyperforce regions and contractual commitments rather than name a data center from memory. Compliance officers' residency constraints stand until they are withdrawn in writing. A claim summary is still claim data. The legacy claims system remains the book of record in its country until a migration is funded. Policy administration may already be a separate core system. Do not assume Salesforce replaces the policy admin system.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Do not collapse to one global org to make an agent easier. The agent has to follow the data, not the other way around.

Group countries by the constraint, not by the org chart. The two in-region countries each get an org hosted in a region that meets the requirement, if such a region exists. If it does not, Salesforce is not the system of record for that claim data and you say so. The other four can share one org if their security and release needs align. Three orgs become two or three on purpose, not four by accident. The legacy claims country stays on its book of record, with Salesforce as a front door only if the front door does not create a forbidden copy of the claim file.

A thin group layer holds what is actually global: product names, non-personal operational metrics, and the identity of an employee who may work in a shared service center. It does not hold claim narratives. A shared service agent who serves an in-region customer works in that region's org, or you do not offer the model. Convenience is not a transfer mechanism.

The copilot is per org, grounded on knowledge and claim data that live in that org, running as the handler so it cannot see another customer's claim. It drafts a letter. It does not send, and it does not decide coverage. Coverage decisions stay in the policy-admin or claims rules you already audit. The draft cites the source article or clause. If the app and the phone disagree, that is a knowledge-ownership problem: one published answer per intent, per country language, owned by an underwriter or claims lead. The agent does not reconcile contradictions by choosing the friendlier one.

Complaints: the customer-facing status comes from the same claim state the phone agent sees. A separate "digital status" field is how the answers diverged. Remove it.

First release in the shared-region org: one claim-status source, one knowledge owner, a draft-only copilot for phone handlers, evals that include a refusal to state coverage. The in-region orgs follow the same pattern after residency is confirmed. You do not train a group model on claim text pulled out of region.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **One global org for the AI program.** Solves the CIO's diagram and the compliance officer's objection by ignoring the officer.
- **Six orgs because there are six flags.** Multiplies operations without a constraint to point at.
- **An agent that emails the customer directly in release one.** A wrong coverage sentence is an obligation, not a draft.
- **Copying claim text to a central Data 360 to "ground the group agent."** That can be the residency breach.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  shared[Shared region org]
  localA[In region org A]
  localB[In region org B]
  legacy[Legacy claims book]
  global[Non personal group metrics only]
  shared --> global
  localA --> global
  localB --> global
  legacy --> localB`,
        body: `Claim text stays in the org that is allowed to hold it. The group layer is deliberately boring.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Trust.** More orgs, harder AI, defensible residency. You say the cost to the CIO without sneering.
- **Fairness.** Customers in every country get the same answer on the phone and in the app, in their language, from one source. The agent discloses itself if the customer ever faces it. In this release, they face a person.
- **Operational excellence.** Each org needs the release path. A center of excellence publishes the pattern so the orgs do not drift into six designs.
- **Reliability.** The legacy book remains authoritative in its country. Salesforce status is a view, and it says so.
- **Resource and cost.** You operate more than one org and you refuse a central lake of claim text that would be a false economy.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Hyperforce region availability may not match the officer's wording. First move: a written question to compliance and to the Salesforce account team, in parallel, before any consolidation business case. If the answers disagree, the officer's constraint wins until it is renegotiated.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I will group countries by the residency constraint, not by the CIO's wish for one model. Claim text does not move to make an agent easier. The agent drafts inside the org, as the handler, and does not speak coverage. The phone and the app read one status. I need the region question answered before I draw a consolidation timeline. I will stop there.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if the CIO orders one org?** Record the constraint and the person who accepted the risk. Then design the least-bad controls. Do not secretly copy data out, and do not pretend administrators are a residency boundary.

**Can a group model train on redacted claims?** Only if compliance agrees the redacted form can leave the region. Redaction is not a slogan. If you cannot prove it, you do not train.

**How do shared services work?** Users and data stay in the regional org. The service center gets access there. You do not replicate the claim to a convenient org beside the contact center's coffee machine.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A central "AI sandbox" refreshed from all production orgs. An agent user with View All Cases. Different status values per channel for the same claim state.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Trust](https://architect.salesforce.com/docs/architect/well-architected/guide/trust-overview.html) for residency and shared responsibility, [agentic trust](https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise-trust.html), and the org-strategy crib. Confirm regions. Do not memorize them from this scenario.`,
      },
    ],
  },
  {
    id: "university-education",
    order: 36,
    title: "Capstone: university professional education",
    tracks: ["solution", "technical"],
    pillars: ["trust", "fairness", "resource-cost", "operational-excellence"],
    skills: ["security", "solution", "data", "communication"],
    minutes: 45,
    kind: "capstone",
    brief: `A university sells professional courses to individuals and to employers. The public catalog must be crawlable. Student records, grades, accommodations, and payment status must not be. Employers sponsor cohorts and want progress, but not a student's disability accommodation or a grade beyond a pass. The current org uses one Contact for prospects, students, and employer billing contacts, and a guest site that was convenient. Marketing wants an agent on the public catalog. The registrar wants Salesforce out of the student system entirely. Finance wants one customer to bill.`,
    question: "Separate the public catalog from the student record, and say what an employer and an agent are each allowed to know.",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Experience and data separation, purpose limitation, and an agent on public content that must not become a back door to student records. A solution architect's communication test is the registrar versus finance tension.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `A student system of record may remain the registrar's system if it already does the job. Salesforce must not become a casual copy of accommodations. Employers are accounts. Students are people with a purpose-specific record. Guest access is a catalog, not a query API. You will confirm current Experience Cloud guest constraints rather than assume a guest user can hold a cohort together.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Split the purposes even if they share an org.

**Public catalog** is an experience of courses, dates, and price. It is cacheable and crawlable. It contains no person. The guest user, if you still need one for anonymous browse, can read catalog objects and nothing else. No contact lookup, no search layout that reaches students, no "helpful" knowledge article that includes a roster.

**Prospect and employer sales** live in CRM. The employer is an Account. The billing contact is a Contact related to the employer, not a student. Finance gets one billable account. That satisfies finance without merging the student into the billing contact.

**Student learning record** — registration, grade, accommodation — lives in the registrar's system if that system is fit. Salesforce stores the minimum to serve: the person id, the enrollment status, and a pass indicator the employer is allowed to see when the student or the contract permits it. Accommodations do not sync. Grades beyond pass do not sync. If the university insists the operational work happens in Salesforce, put it in a private model with a separate permission set for registrar staff, and still do not surface it to the employer community or the guest user. Default to "do not copy" when the registrar already has the record. The rising complaint in these programs is the copy, not the absence of a copy.

**Employer experience:** named sponsor users see their cohort's enrollment and the agreed progress signal, nothing else. Sharing is account-scoped. A report of "all students" does not exist in that experience. Field-level security removes accommodation and detailed grade even if a future integration mistakenly lands the field.

**Agent:** public catalog only, grounded on approved course descriptions, no tools that query Contact, Case, or enrollment. It discloses it is an agent. It cannot look a person up "to be helpful" if you paste a student question into the public bot. A signed-in student assistant, if you ever build one, is a different agent, as that user, in an authenticated experience, and it is not this project.

First release: lock down guest access, separate billing contact from student, employer view of pass-only for one pilot sponsor, catalog agent with no person tools. The registrar integration is a read of enrollment status, not a replica of the file.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **One Contact for everyone, with record types as the security model.** Record types are not sharing.
- **A full student replica in Salesforce so marketing can personalize.** That is how accommodations leak into a campaign.
- **A public agent with CRM tools "just in case."** The catalog does not need them, so they are a back door.
- **Throwing Salesforce away entirely.** Finance and the employer relationship still need a commercial system. The registrar does not need to be that system.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  guest[Public guest]
  catalog[Catalog only]
  agent[Catalog agent no person tools]
  employer[Named sponsor]
  pass[Cohort pass status]
  registrar[Registrar system of record]
  bill[Employer account to bill]
  guest --> catalog
  agent --> catalog
  employer --> pass
  registrar --> pass
  bill --> employer`,
        body: `The guest and the agent never cross to the registrar. The employer sees the thin status. Finance bills the account.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Trust.** Guest and agent are boring on purpose. Marketing loses a few personalized tricks.
- **Fairness.** Accommodations are not a sales attribute. Students get a catalog that is usable and an employer view that does not expose them. Check the catalog against basic accessibility too. A public site that only works with a mouse is still your site.
- **Resource and cost.** You do not build a second student system. You integrate a status.
- **Operational excellence.** Guest-user review becomes a release gate. It is a known failure class.
- **Reliability.** The catalog can be cached. Enrollment status can be slightly delayed and labeled. A grade cannot be "approximately" synced.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The existing guest user can already query Contact. First move: a guest-user access review before any new feature, including the agent. If you attach an agent to a leaky guest profile, you automated the leak.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `The public site is a catalog. The employer is who we bill and who sees an agreed pass status. The student record stays with the registrar, and Salesforce keeps a minimum. The agent answers from the catalog and has no tool that can see a person. I am not asking the registrar to surrender the system of record, and I am not letting finance's single customer become a single Contact with everyone's grades. I will stop there.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if the registrar's system cannot emit a pass indicator?** Then a human upload for the pilot sponsor, audited, not a full extract. Do not take a dump because the API is awkward.

**Can marketing email students?** Only for a purpose they can point at, separate from sponsor reporting, with consent stored, and without accommodation data in the segment.

**Who tests the guest user?** A test that logs in as guest and tries to open a student, a grade, and a case by URL and by search. Put it in the pipeline.

**What about a student who is also the billing contact at their own company?** Two relationships, two purposes, field security on the learning record. Same human, different hats. Do not merge the hats into one profile with everything visible.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Guest user with View All on a custom object "for the catalog filter." An agent action called Find Person. Reporting cohorts through a joined report that includes the accommodation field because it was on the same object.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Trust](https://architect.salesforce.com/docs/architect/well-architected/guide/trust-overview.html), [Fairness](https://architect.salesforce.com/docs/architect/well-architected/guide/fairness), and the agent guardrails crib. Guest user hardening is a current platform topic. Re-read the latest Experience Cloud guest guidance before you give this as advice on a live org.`,
      },
    ],
  },
];

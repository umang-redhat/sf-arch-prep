function drill(spec) {
  return {
    id: spec.id,
    order: spec.order,
    title: spec.title,
    tracks: spec.tracks,
    pillars: spec.pillars,
    skills: spec.skills,
    products: spec.products,
    minutes: 25,
    kind: "drill",
    brief: spec.brief,
    question: spec.question,
    sections: [
      { id: "testing", title: "What this tests", body: spec.testing },
      { id: "assumptions", title: "Assumptions to state", body: spec.assumptions },
      { id: "architecture", title: "Recommended architecture", body: spec.architecture },
      { id: "rejected", title: "Options rejected", body: spec.rejected },
      { id: "diagram", title: "Diagram", mermaid: spec.mermaid, body: spec.diagram },
      { id: "tradeoffs", title: "Trade-offs by pillar", body: spec.tradeoffs },
      { id: "risks", title: "Risks and first move", body: spec.risks },
      { id: "say", title: "How to say it", body: spec.say },
      { id: "followups", title: "Follow-ups", body: spec.followups },
      { id: "antipatterns", title: "Anti-patterns", body: spec.antipatterns },
      { id: "sources", title: "Sources", body: spec.sources },
    ],
  };
}

export default [
  drill({
    id: "plg-handoff",
    order: 37,
    title: "When a trial becomes a sales conversation",
    tracks: ["solution", "technical"],
    pillars: ["operational-excellence", "resource-cost", "trust"],
    skills: ["solution", "data", "communication"],
    products: ["gtm", "sales"],
    brief: `Northwind Software sells a developer tool. Anyone can start a trial. About 18,000 trials a month become tenants. Two thousand of those look like a company you already sell to. Sales leadership wants an opportunity, an owner, and a sequence for every trial before the quarter ends. The product database knows the tenant, the domain, and the usage. Salesforce knows accounts, and it is messy. Marketing's form does not mention a sales call. Privacy has not blessed the dialer.`,
    question: "When does a human take the account, what is an opportunity, and what do you refuse to load into Sales Cloud?",
    testing: `Whether you can separate product-led demand from a forecast. The interviewer wants a match rule, a consent gate, and a first release that is not "an opportunity per signup."`,
    assumptions: `The product is the system of record for the tenant. Salesforce is the system of record for the relationship once a human owns it. Finance does not forecast trials. Calling a person requires a basis privacy will name. You will not quote license prices.`,
    architecture: `Match the trial to an account on a registry id or a verified domain before anyone inserts. Ambiguous matches go to a queue a human clears. A trial never creates a second account for a customer you already have, and conversion never overwrites that account's owner.

The trial stays a tenant and a lifecycle state. A product-qualified flag is a summary Salesforce may store: score, time, and the reason. It is not an opportunity. An opportunity is created only when the motion says a seller will work a commercial event you intend to forecast, and only if the contact basis allows outreach. Until then the seller can see a worklist. They do not get a thousand stages called "trial."

Usage events stay in the product store. The account may show a weekly summary. Tasks per click are rejected. The dialer reads a callable flag that marketing and privacy own. A hot score does not set that flag.

First release: match rate on the top domains, one worklist for sellers, no auto-created opportunities, and a report of collisions with existing customers. Second: opportunity creation when a human accepts the account. The sequence tool comes after the basis is real, not before.`,
    rejected: `- **An opportunity per trial.** The pipeline becomes a signup report and commit becomes fiction.
- **Auto-merge on email domain alone.** Subsidiaries and personal mail will collapse the wrong companies.
- **Letting the SDR own the account on convert.** Existing enterprise owners get stolen by a form fill.
- **Loading raw product events as tasks.** You buy a large-data problem and sellers still will not read it.`,
    mermaid: `flowchart LR
  trial[Product trial] --> match{Matched account?}
  match -->|yes| account[One account]
  match -->|no and clear| account
  match -->|ambiguous| queue[Human review]
  queue --> account
  trial --> signal[Qualified signal]
  signal --> gate{Callable and worth a seller?}
  gate -->|no| lifecycle[Lifecycle only]
  gate -->|yes| opp[Opportunity]`,
    diagram: `The trial joins an account. It becomes an opportunity only after a human gate. Most signups stop at the signal.`,
    tradeoffs: `- **Operational excellence.** A queue for ambiguous matches is slower than auto-create and is the only way the account stays true.
- **Trust.** You will delay outreach that marketing already wrote copy for. The delay is the consent design.
- **Resource and cost.** You refuse the activity volume. Sellers get a summary instead of a perfect timeline.
- **Fairness.** A score does not decide who may be called. The basis does.`,
    risks: `Sales will export the trial file and dial it anyway. First move: turn off the export and agree the callable flag with privacy before any sequence is connected.`,
    say: `The account is the company, matched before insert. A trial is not an opportunity. A seller takes it when we are allowed to contact them and there is a commercial event worth a forecast. I will not load product clicks into activities to make the CRM look busy.`,
    followups: `What is the match key? A registry id if you have one, otherwise a verified corporate domain, with a human on the leftovers. Personal mail does not match an account.

How do you measure the release? Match precision on known customers, duplicate rate, and how many opportunities a human actually worked. Signups created is not the metric.

What does the AE see on an existing customer that starts a new trial? The tenant on their account, and no owner change.`,
    antipatterns: `A lead queue that converts at night and reassigns the account. A score threshold that creates opportunities in a scheduled flow. Calling the absence of an unsubscribe a consent.`,
    sources: `Use the GTM and Sales Cloud sections. Confirm current Sales Cloud lead conversion and duplicate-rule behavior rather than reciting a click path. Consent language is the customer's counsel, not a checkbox you invent.`,
  }),
  drill({
    id: "usage-billing",
    order: 38,
    title: "Usage, commit, and the invoice",
    tracks: ["solution", "technical"],
    pillars: ["reliability", "resource-cost", "trust"],
    skills: ["solution", "integration", "data"],
    products: ["gtm", "revenue"],
    brief: `Lattice Metrics sells an annual platform fee plus a prepaid usage commit, then bills overage monthly. The product emits usage. Finance bills from a billing platform and posts the invoice to the ERP. Sellers quote in Salesforce and want the invoice total on the opportunity so the forecast matches "what the customer paid." Last month a replayed usage file double-billed three customers. A late file then arrived after the invoices had gone out. Someone proposed a new opportunity to "correct the revenue."`,
    question: "What does Salesforce own, what does billing own, and how do you correct money without corrupting the forecast?",
    testing: `System of record for a hybrid SaaS charge, idempotency, and the discipline not to turn a billing correction into a sales opportunity.`,
    assumptions: `Billing, or Revenue Cloud Billing if that is the module they actually own, rates usage and issues the invoice. The ERP holds the financial posting. Salesforce holds the quote and the commercial relationship. You will confirm which revenue products are in the contract before you name objects. You will not quote a price.`,
    architecture: `The quote sells two promises: the subscription and the commit. Those become contract terms and assets you can renew. Overage is not a seller-typed line. Billing rates usage against the commit and the contracted price, then invoices. Salesforce stores the contract identifiers and a pointer to the latest invoice status. It does not calculate the official total in a flow.

List price has one master. The quote stores the offer it made and when. The contract stores what must be billed. A website price change does not rewrite either of the last two.

Usage files are idempotent on a batch id. A replay returns the original result. Late usage after an invoice is a billing correction: catch-up, credit, or next cycle, referencing the original invoice. It is not a new opportunity and it is not a second subscription. Salesforce may show an exception on the account so customer success can talk about it. The exception is labeled as billing, not as bookings.

The opportunity amount, once a quote exists, is the contracted booking, not the month's overage. Overage is not forecast as if it were a new logo. If leadership wants a view of expected overage, it is an estimate with a time, from billing, and it is not added into commit.

First release: one product, commit plus overage, idempotent usage batch, invoice pointer, and a ban on correction opportunities. Do not migrate every historical SKU in the same release.`,
    rejected: `- **Salesforce as the invoice.** A flow that multiplies usage by price will drift from tax, credits, and the ERP.
- **A new opportunity per correction.** Forecast and commission inherit a billing error.
- **Two-way price book sync.** By morning both systems are master.
- **Replaying the file by deleting invoices.** The audit and the customer trust both die.`,
    mermaid: `flowchart LR
  product[Product usage] --> billing[Billing rates]
  quote[Salesforce quote and contract] -->|contract price and commit| billing
  billing --> invoice[Invoice]
  invoice --> erp[ERP posting]
  billing -->|status pointer| quote
  late[Late or replayed usage] --> billing`,
    diagram: `Salesforce sells the promise. Billing rates and invoices. Late usage returns to billing, not to a new opportunity.`,
    tradeoffs: `- **Reliability.** Idempotency and a correction document are less glamorous than a real-time usage chart and they are the design.
- **Resource and cost.** You do not stand up a second rating engine inside the CRM because the quote UI can multiply.
- **Trust.** Credits have an owner and a reason. A deleted contract does not.
- **Operational excellence.** The forecast definition is written on the page: bookings are not invoices.`,
    risks: `Sellers will type overage into the opportunity amount so the quarter looks right. First move: lock the amount to the approved quote and publish the definition of bookings versus billed.`,
    say: `The quote owns the subscription and the commit. Billing owns rating and the invoice. The ERP owns the posting. A replayed or late usage file corrects the bill. It does not become pipeline. I will not put the official total in a Salesforce flow.`,
    followups: `Where does Revenue Cloud Billing sit? It is the billing module when they have bought it. It is not implied by a quoting license. If an external biller already works, do not replace it in this release.

What is the idempotency key? The usage batch id plus the contract id, stored and unique before any invoice line is created.

Can the seller see usage? A summary, labeled with the time it was copied. Not the event stream, and not a number they can edit.`,
    antipatterns: `Deleting the contract to fix a start date after the invoice exists. An agent that "trues up" by creating an opportunity. A nightly two-way sync of price books.`,
    sources: `Use the GTM and Revenue Cloud sections. Salesforce's July 2026 statement: CPQ is end of sale, not end of life. Revenue Cloud Advanced is the successor direction for quoting, and billing is a separate module. Confirm what this company owns. Do not recite a rate card.`,
  }),
  drill({
    id: "renewal-motion",
    order: 39,
    title: "Two teams, one renewal",
    tracks: ["solution"],
    pillars: ["operational-excellence", "resource-cost", "fairness"],
    skills: ["solution", "communication", "data"],
    products: ["gtm", "sales", "revenue"],
    brief: `Halcyon Cloud is past the land-grab. Customer success managers run a health score and a renewal forecast in a spreadsheet. Account executives run a second forecast by cloning last year's new-logo opportunity. Both numbers are rolled into the board pack. Last quarter the sum was 18 percent above what billing actually renewed. A vice president wants a single opportunity stage model for new logo, expansion, and renewal so "the CRM is simple." The contracted subscriptions live in the billing system. Salesforce assets are incomplete and a year stale.`,
    question: "Who owns the renewal, what does it start from, and why will you not use one stage model?",
    testing: `Operating design for net revenue retention. One metric, two jobs, a renewal that starts from the contract rather than from a cloned opportunity.`,
    assumptions: `Billing holds the live subscription. Salesforce will hold the commercial event and a pointer, not a second ledger. One team is in front of the customer for a given renewal. Commission is out of scope except that it must not require two Closed Won opportunities.`,
    architecture: `Make the contracted subscription readable in Salesforce, as an asset or a faithful pointer with an external id, before anyone forecasts. The renewal opportunity is created from that subscription: products, quantities, term end, and the price you are actually obliged to. It forecasts the renewal amount, not a clone of a three-year-old new logo.

Customer success owns health, risk, and the recommendation to intervene. They sit on the account team. They do not own a second opportunity for the same renewal. Sales owns the commercial event when a quote and a negotiation are required. If the motion is a no-touch renew, sales does not get a fake opportunity either. The job is a billing renewal with an exception queue when something is at risk.

New logo, expansion, and renewal do not share stages. They can share an account and a homepage. Expansion forecasts the delta and amends the contract. A mid-term add-on is not a second full subscription.

Net revenue retention is calculated from billing outcomes, once. Both teams read it. The board pack stops summing the spreadsheet and the CRM. The stale Salesforce assets are repaired for the renewing cohort first, not for the entire history.

First release: one segment, renewal from the contract, one opportunity or none, CS on the team, and the board number sourced from billing. The single stage model is the thing you refuse.`,
    rejected: `- **One stage model for every motion.** Commit stops meaning anything.
- **Cloning last year's opportunity.** Dead products and old discounts become this year's contract.
- **CS and sales each forecasting the same dollars.** The 18 percent gap is the design working as built.
- **Rebuilding every asset before the next renewal cycle.** The cohort that renews in ninety days is the release.`,
    mermaid: `flowchart LR
  billing[Billing subscription] --> asset[Contract pointer]
  asset --> renewal[Renewal event]
  cs[Customer success health] --> renewal
  sales[Seller quote] --> renewal
  renewal --> booking[One booking]
  billing --> nrr[Retention metric]
  booking -.->|does not replace| nrr`,
    diagram: `The renewal starts from what was contracted. Health informs it. One booking is forecast. Retention is calculated from billing, not from the sum of two pipelines.`,
    tradeoffs: `- **Operational excellence.** You will disappoint a VP who wanted one stage bar. The forecast becomes usable.
- **Resource and cost.** Repairing assets for a cohort is smaller than a data conversion program and it is enough.
- **Fairness.** The customer gets one offer. Two teams in the account is fine. Two proposals is not.
- **Trust.** Commission cannot depend on a duplicate Closed Won. Influence is a split, not a second deal.`,
    risks: `The spreadsheet will survive because people do not trust the new asset. First move: reconcile twenty renewals by hand with finance and publish the gaps before you turn off anyone's sheet.`,
    say: `Renewal starts from the contracted subscription, not from a cloned new logo. Customer success owns health. Sales owns the commercial event when there is one. New logo, expansion, and renewal do not share a stage model. The retention number comes from billing, once.`,
    followups: `What if there is no seller? Then there is no opportunity. Billing renews, and an exception opens only when health or terms require a person.

How do you represent a downsell? As a change to the renewal amount against the asset, visible as contraction. Not as a lost new-logo opportunity.

What did the 18 percent consist of? Probably overlap plus stale products. You do not design the new process until you classify a sample.`,
    antipatterns: `A health score that creates a renewal opportunity every night. A stage called "CS working" inside the new-logo process. Summing both forecasts in the executive dashboard and labeling it actual.`,
    sources: `Use the GTM, Sales Cloud, and Revenue Cloud sections. Confirm whether renewals in this org come from Salesforce CPQ contracts or Revenue Cloud assets before you name the object. The principle does not depend on the brand. The click path does.`,
  }),
  drill({
    id: "partner-saas-portal",
    order: 40,
    title: "A reseller portal that cannot see the price book",
    tracks: ["solution", "technical"],
    pillars: ["trust", "resource-cost", "operational-excellence"],
    skills: ["security", "solution", "system"],
    products: ["experience", "gtm", "sales"],
    brief: `Sable Host is a multi-tenant SaaS company. Forty resellers register deals and want a portal to see "their" customers, the subscriptions they sold, and a price. Two resellers have already been found quoting each other's discounts, because an AE dropped both deals on a shared account and the pilot site used an internal user. Marketing also wants the public pricing page on the same Experience Cloud site for the campaign next month. Partner users today are contacts an AE enables when they remember. There is no deprovisioning when a reseller agreement ends.`,
    question: "Design the portal, the sharing, and the booking so a reseller sees only what they sold.",
    testing: `External sharing as a design, audience split, joiner-mover-leaver, and a booking rule that does not double-count the partner and the AE.`,
    assumptions: `One org. Resellers are companies with named people, not a shared login. Your AE may assist. Finance will book one contract. The public web is a campaign, not a CRM transaction. Confirm Experience Cloud license shape with procurement. Do not quote a price.`,
    architecture: `Two sites, or a public site that is not this org's guest user. The partner site is authenticated. External defaults on opportunity, quote, and subscription pointers are Private. A reseller user belongs to the partner account and sees deal registrations and subscriptions shared to that account only. Field security hides your margin, floor, and any other reseller's commercial fields. You test with two reseller users and a query, not an admin preview.

Implicit parent access is the bug you look for first. Do not hang the reseller's user off the customer account in a way that inherits the customer's opportunities. The customer admin, if they ever share a site, cannot read reseller margin. If both audiences exist, their records are not children of one account the other can see.

Deal registration becomes one opportunity and one contract, with the partner account as source. The AE is on the team. The AE does not create a second opportunity for the same lines. Commission is a split on that booking.

Provisioning is an invite tied to an active agreement, not a checkbox the AE finds. A scheduled reconciliation deactivates partner users when the agreement is inactive. Just-in-time login is allowed only if the identity assertion includes the partner and the agreement is live.

The public pricing page does not ride this site. Campaign scale and guest users are a different product decision. A form can create a lead through an API.

First release: ten resellers, registrations, private subscriptions, deprovisioning proven on a terminated agreement, no public site, no agent.`,
    rejected: `- **One site for campaigns and partners.** Guest permissions will be relaxed until a partner page works, and that is the incident.
- **A shared reseller login.** You cannot remove one person, and you cannot audit.
- **Page layouts as security.** The API will still return margin.
- **Two Closed Won opportunities, partner and AE.** The board sees twice the booking.`,
    mermaid: `flowchart LR
  reseller[Reseller user] --> site[Partner site]
  site --> deal[Their registration]
  site --> subs[Subscriptions they sold]
  deal --> contract[One contract]
  ae[Your AE] --> contract
  other[Another reseller's price] -.->|no access| reseller
  public[Public pricing] --> web[Separate channel]`,
    diagram: `The reseller reaches only their commercial records. Your AE joins the same contract. The public site is not this sharing model.`,
    tradeoffs: `- **Trust.** You will ship a plainer portal because every extra object is another share to test.
- **Operational excellence.** Deprovisioning is part of release one, which slows the demo and prevents the leftover-user incident.
- **Resource and cost.** A second site feels like duplicate work and is cheaper than an org full of guest access.
- **Fairness.** A reseller who leaves the partner company loses access the same week. You do not wait for the AE to remember.`,
    risks: `The pilot's internal user is still in someone's browser. First move: kill that user and rerun the two-reseller test before any more partners are invited.`,
    say: `Resellers get named users on a private site, scoped to their account, with margin hidden by field security. One deal becomes one contract. The AE assists. They do not book it twice. The campaign site is not this site. Access ends when the agreement ends.`,
    followups: `What if two resellers register the same customer? The registration is a claim with a conflict queue. It is not two opportunities. You decide the rule, first-valid or AE-arbitrated, and you write it down.

Where are invoices? If the reseller should see them, fetch from billing. Do not copy every PDF into Experience files.

What about an agent on the portal? Not in this release. If it comes, it runs with the reseller's ceiling, not as an internal admin.`,
    antipatterns: `Partner super-user role under the customer account. Guest CRUD left from a template. An AE-owned contact with "enable as partner" and no end date.`,
    sources: `Use the Experience Cloud and GTM sections, and the sharing crib. Confirm current external sharing defaults, sharing sets, and partner role behavior. Implicit access is the surprise. Do not invent a license price.`,
  }),
  drill({
    id: "saas-severity",
    order: 41,
    title: "Severity is not a feeling",
    tracks: ["solution", "technical"],
    pillars: ["trust", "reliability", "fairness", "operational-excellence"],
    skills: ["solution", "data", "integration"],
    products: ["service", "gtm"],
    brief: `Pylon Analytics runs a B2B product. Support severity is a picklist the customer sets, so everything arrives as P1. Entitlements live in a spreadsheet keyed by a nickname, not by the billing subscription. During last month's outage the same tenants opened chat, email, and in-app cases, and the queue tripled. Engineering wants each case mirrored as a bug. Leadership wants the product's event stream stored on the case so agents "can see what happened." A follow-the-sun process reassigns the owner every eight hours.`,
    question: "Design the case, the clock, and the boundary with engineering and the product.",
    testing: `Entitlement as a consequence of the contract, one issue as one case, and the discipline to keep telemetry and defects out of the case object.`,
    assumptions: `Billing knows who has a live subscription and which support tier was sold. The product store keeps events. Engineering has its own backlog tool. One org for service. You will not promise a response time the contract does not contain.`,
    architecture: `Entitlement sits on the subscription pointer: tier, hours, and response target. The case inherits the clock from that record. A customer urgency field can reorder work inside the entitlement. It cannot give a lapsed tenant the enterprise clock. A platform defect is your incident regardless of tier. A feature request is not. Lapse is read from billing, not from an agent's memory.

An outage is one incident. Each tenant that contacts you gets one case linked to it, idempotent on tenant plus incident, and later messages on any channel attach to that case. You do not open a case per channel and you do not batch-create a case for every silent tenant. Proactive notice is a communication from the incident.

The defect is a linked engineering record. Many cases can point at one defect. Closing the defect does not close the cases. Comments do not mirror both ways. A status the customer should hear is copied on purpose.

The case stores a correlation id, a window, and a short summary. Events stay in the product. If the agent needs detail, a component queries that store for this tenant and this window. It does not persist the stream.

The owner stays the queue or the accountable person. Follow-the-sun changes who is available. It does not reassign the owner every shift and reset milestones. Internal notes and external replies are different fields, and the portal user can read only the external ones.

First release: entitlement for the top contracts, one incident pattern, link to engineering, no telemetry children, ownership left alone. The spreadsheet is the input to the load, then it is retired for that cohort.`,
    rejected: `- **Customer-selected severity as the SLA.** You did not sell that.
- **A case per event or per channel.** The queue becomes the outage.
- **Mirroring every case into a bug and back.** Two lifecycles and a comment storm.
- **Reassignment as a paging system.** Accountability and the clock both break.`,
    mermaid: `flowchart LR
  sub[Subscription entitlement] --> clock[Response clock]
  channels[Chat email in-app] --> case[One case]
  incident[Outage incident] --> case
  case --> clock
  case --> defect[Engineering defect]
  product[Product events] -.->|summary only| case`,
    diagram: `The contract sets the clock. Channels attach to one case. Engineering and telemetry stay outside, linked or summarized.`,
    tradeoffs: `- **Trust.** You will tell a loud lapsed tenant the truth about their tier, and you still need a path if the cause is your defect.
- **Reliability.** Idempotent case creation survives the retry storm. A fan-out of cases would not.
- **Fairness.** The portal shows the reply, not the war room.
- **Resource and cost.** You refuse to store the event stream. The console queries it.`,
    risks: `The spreadsheet nicknames will not match billing ids. First move: a match trial on the top fifty contracts before you design queues around a tier you cannot join.`,
    say: `The subscription sets the clock. One issue is one case, no matter how many channels shouted. Engineering gets a link, not a clone. Telemetry stays in the product. The owner does not change because the shift did.`,
    followups: `What does the lapsed tenant get? A defined non-contract path, not the enterprise SLA and not silence if you caused the incident.

How do you ground an agent here? On this account's entitlement and published knowledge that matches it. Not on an article that promises unlimited support.

What is the idempotency key? Tenant plus incident id for outage cases. A customer hashing the same message twice must not double the queue.`,
    antipatterns: `A dummy case so every bug has a parent. A flow that sets priority from the picklist the customer chose. Follow-the-sun ownership changes that restart milestones.`,
    sources: `Use the Service Cloud and GTM sections. Confirm current entitlement, milestone, and Experience Cloud field access in the org you are designing for. Do not describe Omni-Channel as if it were a data model.`,
  }),
  drill({
    id: "quote-agent",
    order: 42,
    title: "An agent that wants to discount",
    tracks: ["solution", "technical"],
    pillars: ["trust", "operational-excellence", "resource-cost", "fairness"],
    skills: ["security", "solution", "communication"],
    products: ["agentforce", "ai", "revenue", "gtm"],
    brief: `Northline has a working quote process. Discount below a floor goes through an approval the seller cannot skip, except that several sellers edit the opportunity amount afterward and the forecast follows. Leadership wants an Agentforce assistant that "builds the quote and applies the usual discount" so sellers spend time with customers. The pilot testers are administrators. A data library of old proposals includes last year's price PDF. Product descriptions are free text from marketing and occasionally from customer emails pasted in. During a monthly price load, quotes have been priced on a half-updated book.`,
    question: "What may the agent do, as whom, and what still has to be true of price when the agent is off?",
    testing: `The difference between a draft and a control, running-user risk, grounding, and a commercial lock the model cannot talk past. Also the AI versus Agentforce split: a drafter is not an actor.`,
    assumptions: `There is already a quote and an approval workflow. The price book is the list master during the business day, and it is dirty during the load. Masking in the Trust Layer is disabled for agents on the current architecture guidance. You will not quote consumption prices. Confirm whether the product says topic or subagent before you correct anyone's vocabulary.`,
    architecture: `The agent is a sales assistant. It runs as the seller, which means you first fix the seller: they cannot see another team's book, and they cannot type the opportunity amount after approval. Otherwise the agent inherits the hole and uses it faster.

The agent may read the catalog and draft lines onto a quote the seller can see. It may explain the floor. It may submit the existing approval flow. It may not write the discount, the net price, or the amount, and it may not send the quote. "The usual discount" lives in the approval policy, versioned, not in a prompt and not in last year's PDF. The data library does not compete with the price book. If a number is required, the action reads the book. Expired proposals are not retrieved.

Create and submit use an idempotency key so a timeout does not insert two quotes. Customer-pasted text in a description cannot choose the tool or the amount. That string is in the eval set.

During the price load, a flag the on-call owner can flip disables the pricing action without a deploy. The seller's quote screen still works, and it refuses to price while the book is marked dirty. Open drafts are not deleted.

Evals run as a real seller, not as an admin: a record they must not see, a below-floor request, a retry, a timeout, and the injection sentence. The Trust Layer still filters known injection patterns and logs the call. It does not mask this path, and it does not approve the discount.

First release is draft-only, on one product line, with the amount lock shipped in the same release. Sending, amending a signed quote, and a portal agent are out.`,
    rejected: `- **One agent that also does service and the partner portal.** The running user would become the union of every permission.
- **An instruction that says "never discount" while the action can write the field.** The instruction is not the control.
- **Admin-only pilot as evidence.** They can see everything. The test is a user who cannot.
- **Leaving the agent on during the price load.** A half-updated book will be quoted with confidence.`,
    mermaid: `flowchart LR
  seller[Seller] --> agent[Quote agent]
  book[Price book] --> agent
  agent --> draft[Draft quote]
  draft --> policy[Approval workflow]
  policy --> seller
  pdf[Old price PDF] -.->|not a price source| agent
  load[Price load] -.->|switch off| agent`,
    diagram: `The agent drafts from the live book. Approval is the only way through the floor. The old PDF and the dirty load do not get a vote.`,
    tradeoffs: `- **Trust.** Draft-only will feel timid in the demo. It is the release that cannot silently reprice.
- **Operational excellence.** The kill switch and the eval are part of the same release as the prompt. A prompt alone is not a launch.
- **Resource and cost.** You do not send the whole account into the model. The job needs the lines, the floor, and the account name.
- **Fairness.** The seller remains the person who sends. The customer is not negotiated with by a model in this release.`,
    risks: `Sellers will keep a side path that edits the amount, and the agent will be blamed for a human hole. First move: lock the amount to the approved quote before the agent is allowed to create a draft.`,
    say: `The agent runs as the seller and may draft from the current price book. It may not set a discount or send. Approval is a workflow. Last year's PDF is not a price. I can turn the agent off during a price load, and the seller still has the screen. I will not call an admin demo a test.`,
    followups: `Why not run it as a super-user that is "more accurate"? Because accuracy on records the seller cannot open is a leak. Masking will not save you. It is off for agents.

What is the idempotency key? A client key on the draft, unique, returned on retry.

When does this become an actor? When you deliberately add an action that submits or sends, with the checkpoint and the evals for that side effect. Not by widening the prompt.`,
    antipatterns: `A topic description of "help with anything commercial." Standard actions left on from a template, including ones that update money. Grounding on a library folder named proposals-final.`,
    sources: `Use the Agentforce and AI sections and the agentic trust guidance. Confirm the current topic or subagent vocabulary and the Trust Layer masking limitation before you state it as a control. Do not quote consumption rates.`,
  }),
];

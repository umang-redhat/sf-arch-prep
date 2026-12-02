export default [
  {
    id: "activity-ldv",
    order: 8,
    title: "Eighty million activities and a report that never returns",
    tracks: ["technical", "solution"],
    pillars: ["reliability", "resource-cost"],
    skills: ["data", "system"],
    minutes: 25,
    kind: "drill",
    brief: `A 15-year-old sales org has about 12 million accounts, many of them inactive legal entities, and roughly 80 million Task and Event records. List views on Activity time out. A Monday-morning pipeline report sometimes runs, sometimes fails with a non-selective query complaint. One integration user owns tens of millions of historical tasks loaded during a migration. Sharing recalculation after a role change has taken six hours and blocked a deployment.

Sales leadership wants "all activity on the account page" and a report of every call this decade. The data team wants to know if they should buy a bigger org.`,
    question: "What do you change about grain, ownership, and where the decade of calls is allowed to live?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Large-data judgment. The interviewer wants the structural fix: skew, selectivity, and archive. A custom index is a supporting actor, not the plot.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Recent activity, roughly a rolling year, is operational and belongs where the seller works. Older activity is a record, not a queue. The integration user is not the business owner. You will confirm current skew and selectivity guidance before quoting a threshold. A figure near ten thousand children under one owner or parent is the historical warning light, not a number to die on.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Stop storing the decade in the operational activity tables as if it were this week's work. Keep a rolling window of tasks and events in CRM, owned by the seller or a queue that is actually a team, not by the migration user. Archive older activity to a store shaped for history: a warehouse, or Big Objects only if the access pattern is a rigid lookup by account and date and you accept that Big Objects are not a flexible report writer. Most "show me every call" requests are warehouse or CRM Analytics jobs. Put a summary back on the account: last activity date, count in the last 90 days, a link to the historical store.

Redistribute ownership of what remains. A planned transfer off the integration user, in batches, with deferred sharing calculation if the volume requires it. Do not start that transfer on the morning of a role change.

Fix the report by giving it a selective predicate the business actually wants: my team's open opportunities, activity this month, status that is indexed. If the Monday report is an extract of a decade, it does not belong in a CRM report. Move it. A skinny table is a later, Salesforce-managed acceleration for a hot selective query, not the first sentence of the answer.

The account page shows recent activity only. A related list of 80 million is not a requirement. It is a timeout.

Inactive legal-entity accounts that exist only to hang history should not stay in the seller's search scope. Mark them, exclude them from person-search, and stop sharing them through the deep hierarchy if no one works them.

There is no bigger Salesforce org to buy that makes an unselective query of 80 million tasks polite. Say that clearly, without sarcasm.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Custom indexes on every filter anyone has ever used.** Indexes are not free, they do not fix skew, and they do not make "contains" selective.
- **Public Read Only so sharing calculation gets simpler.** May change calculation cost and definitely changes who can see a customer's calls. Do not trade privacy for a report.
- **Deleting history.** The business asked to keep the decade. Move it. Do not burn it.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  seller[Seller]
  acct[Account]
  hot[Recent tasks and events]
  cold[Historical activity store]
  seller --> acct
  acct --> hot
  acct --> cold`,
        body: `The account page reads the hot store. The decade is one click away, not in the related list query.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Reliability.** The operational org gets quieter. A seller who truly needs an eight-year-old call waits on the archive path.
- **Resource and cost.** You stop paying operational complexity for cold rows. The archive is a cost you take on purpose.
- **Trust.** Moving data is a chance to drop fields the warehouse does not need. Take that chance. Call recordings and free-text notes are not an automatic copy.
- **Operational excellence.** The archive job needs a reconciliation count and an owner, or you will create a silent gap.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The first risk is a bulk owner change that locks the org harder than the report does. First move: measure the skew, identify the integration user and the top parent accounts, and run the archive of the oldest closed year in a full or partial sandbox before any ownership update.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `The report fails because we asked a transactional store to be a decade of telemetry, owned by one migration user. I would keep a rolling window, give it real owners, and put history where analytical queries belong. I would not ask Salesforce for a bigger org, and I would not index my way out of the grain.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if sellers must full-text search old notes?** That is a search index outside the related list, with a retention rule. It is still not a CRM report of 80 million rows.

**Do skinny tables fix skew?** No. They can speed a narrow query. The ownership problem remains.

**Can Data 360 be the archive?** It can hold and activate history if that is the platform you already run. Do not stand up Data 360 only to rescue a bad related list. A warehouse you already have is the boring, correct answer.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A nightly job that undeletes or re-parents everything to a single "Archive" account, creating parent skew on purpose. Reporting snapshots of all tasks. Telling the business the platform is "down" when the design is the outage.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Reliability patterns](https://architect.salesforce.com/docs/architect/well-architected/guide/reliability-overview.html) and the LDV crib. Confirm current large-data and Big Object constraints before you promise a query pattern on the archive.`,
      },
    ],
  },
  {
    id: "erp-nightly-locks",
    order: 9,
    title: "The nightly price load misses the open",
    tracks: ["technical"],
    pillars: ["reliability", "operational-excellence"],
    skills: ["integration", "data"],
    minutes: 25,
    kind: "drill",
    brief: `Every night an ERP sends about 1.5 million price-book entries and 200,000 inventory balances into Salesforce. Sellers start at 07:00 local, which is three time zones. The load often finishes at 09:30, and on Thursdays it fails with row-lock errors on a handful of parent products that have tens of thousands of price rows. The middleware retries the entire file. Duplicate prices have been found. The business has asked for "real-time pricing" because the nightly load is late. The ERP team says the source file is only produced at 01:00.`,
    question: "How do you make the morning trustworthy without pretending the file is a clickstream?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Bulk integration, lock contention, idempotency, and the courage to refuse real-time when the source is a nightly file.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `The ERP is the price system of record. Salesforce needs today's price at 07:00 in the earliest zone, not a sub-second feed. A small set of products are hot parents. You can ask the ERP for a delta. You will confirm current Bulk API behavior rather than quoting a batch size as if it were physics.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Keep a batch pattern. Change the contract. Ask for a delta of prices and balances that changed, plus a weekly full reconciliation, not a blind 1.5 million-row replay every night. Upsert on an external id composed of product, price book, and currency, or whatever the grain truly is. The middleware retries failed chunks, not the entire file, and it does not treat "lock" as "insert a second row."

Sequence the load. Parents before children. Inventory and price that touch the same product should not run as two parallel bulk jobs in parallel mode against the same parent. Use a smaller scope or serial mode for the hot products, and keep parallel mode for the long tail if tests show the tail is clean. Spread the hot parents so you are not updating fifty thousand children under one product in one pounding wave. If the data model has a single generic product that owns an absurd number of prices, split the book or the product grain. That is skew, and retries make it worse.

Start the job as soon as the file lands, with a deadline alarm at 05:30 in the earliest zone. If the deadline will miss, the previous good price remains and a banner tells sellers the as-of time. A stale labeled price is better than a half-applied book that looks current.

Reconciliation is a query the ERP and Salesforce both agree: counts and checksums by price book. Differences go to a dead-letter object a person owns. They do not go back into an infinite retry.

Real-time is justified only for the exception the business can name: a corrected price on an open quote, pushed as a single message. It is not justified for the nightly population. Say that the ERP does not produce the file until 01:00, so "real-time" would be real-time delivery of stale batch data, plus a new locking problem during the day.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Synchronous callouts from the product page to ERP for every seller.** Forty thousand page views do not get to hammer ERP because the batch was designed badly.
- **Full file, parallel bulk, retry the file.** This is the incident you already have.
- **Moving the entire CPQ engine into the ERP to avoid locks.** A different program. Not the answer to Thursday's lock.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  erp[ERP nightly delta]
  mid[Middleware chunked upsert]
  hot[Hot products serial]
  tail[Long tail parallel]
  crm[Price book external id]
  recon[Reconciliation queue]
  erp --> mid
  mid --> hot
  mid --> tail
  hot --> crm
  tail --> crm
  mid --> recon`,
        body: `One delta, two speeds, a person-sized queue for the rows that will not upsert.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Reliability.** Sellers get a known as-of time. You give up the fantasy of a live ERP on every screen.
- **Resource and cost.** A delta cuts API and lock cost. Someone has to build the delta. A weekly full file keeps you honest.
- **Operational excellence.** The 05:30 alarm and the checksum are the release criteria, not "the job went green" while 4% of chunks failed.
- **Trust.** Price is commercially sensitive. The integration user for this load writes price rows and does not read cases.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The external id is not actually unique, so upsert updates the wrong tier. First move: profile the key, prove uniqueness on a month of files, and only then turn off the full replay.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `The source is a nightly file. I will not design a real-time integration that waits for 01:00. I will load a delta by external id, keep hot parents out of a parallel stampede, retry chunks idempotently, and show sellers the as-of time if we miss 07:00. The full file becomes the weekly proof, not the nightly habit.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if inventory must be live for a configured product?** That one check is a request-reply at quote time, with a timeout and a "could not confirm" state. It does not replace the balance feed used for planning.

**Who gets paged?** The integration owner if the deadline alarm fires or the checksum diverges past an agreed tolerance. Not the whole sales org.

**Can you run the load in the business's afternoon somewhere?** Only if you are explicit that those sellers see tomorrow's price early or yesterday's price late. Do not hide a timezone compromise inside "nightly."`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Catching lock errors in Apex and inserting a duplicate price "so the row exists." Truncating the price book every night and leaving a window with no price. Using a workflow that updates the parent product once per child.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Reliability patterns](https://architect.salesforce.com/docs/architect/well-architected/guide/reliability-overview.html) and the integration crib. Confirm current Bulk API parallel-lock guidance before you pick a mode in production.`,
      },
    ],
  },
  {
    id: "checkout-sync",
    order: 10,
    title: "Three synchronous callouts on the busiest day",
    tracks: ["technical", "solution"],
    pillars: ["reliability", "resource-cost"],
    skills: ["integration", "solution"],
    minutes: 25,
    kind: "drill",
    brief: `A wholesaler's Salesforce commerce-and-CRM flow confirms an order by calling inventory, credit, and tax synchronously while the buyer waits. A normal day is 8,000 orders. A planned promotion will peak near 80,000 orders in six hours. Each callout averages 1.2 seconds and sometimes 8. Timeouts have already created orders in Salesforce that the ERP does not know about, and ERP orders the CRM marked as failed. The promotion date is fixed. The CTO wants "no new middleware before the promotion" and also "no duplicate orders."`,
    question: "What do you change before the promotion, and what do you explicitly leave imperfect?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Failure design under a known spike. The interviewer wants a reservation or a durable queue, not a pep talk about governor limits.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `The buyer can be shown "accepted, confirming" for a short period. Inventory and credit are the two checks that can still reject the order. Tax can be estimated and adjusted if you say so. There is already some integration tier, even if it is not a product you love. You will not introduce a six-month platform migration before a fixed promotion date.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Take the three callouts off the user-save transaction. The click writes a durable order request in Salesforce with a client-generated idempotency key and a state of Pending Confirmation. A single orchestration, which can be the middleware you already have or a small service you already operate, calls inventory, credit, and tax. Where the providers allow it, those reads happen in parallel and the orchestration returns one result. The buyer sees pending, then confirmed or rejected. The screen does not hold a Salesforce transaction open for three callouts.

Inventory and credit remain authoritative. If either rejects, the order does not confirm and any soft reservation is released. Tax can be quoted as an estimate if finance agrees, with a later adjustment path. If finance does not agree, tax stays in the orchestration, still outside the Salesforce transaction, and the buyer waits on the page's own polling, not on a trigger.

Retries use the same idempotency key. The ERP treats a replay as the same order. The bug you have today, CRM-only and ERP-only orders, is a missing key plus a synchronous transaction that died in the middle. Fix the key even if you fix nothing else.

For the peak, pre-scale the orchestration and agree a bulk reservation or a cached available-to-promise for the promoted products, refreshed on a short interval, with the exact check only when the cache says the item is tight. That is a business compromise. Name it. A cache that oversells without a backorder policy is not a design.

Protect Salesforce. The order-create path does local validation only. No callout from the trigger. API and async budgets are watched during the promotion with a person assigned. If the orchestration falls over, Salesforce stops accepting new pending orders behind a clear message rather than piling up a queue nobody will drain. That circuit breaker is the reliability feature.

What you leave imperfect: you will not replace the three providers, you will not build a new middleware estate, and you will not promise sub-second confirmation at 80,000 orders if credit still takes a second. You will promise no silent split-brain order.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Raising timeouts and keeping the callouts in the trigger.** Heavier failure, same split brain.
- **A new enterprise bus before the promotion.** The date will win and the old path will stay. Use what you can operate in the weeks you have.
- **Skipping credit checks for the day.** A commercial decision, not an architecture convenience. Only if risk explicitly accepts it in writing.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  buyer[Buyer]
  crm[Order request pending]
  orch[Orchestration]
  inv[Inventory]
  credit[Credit]
  tax[Tax]
  erp[ERP same idempotency key]
  buyer --> crm
  crm --> orch
  orch --> inv
  orch --> credit
  orch --> tax
  orch --> erp
  erp --> crm`,
        body: `The browser waits on status. The Salesforce transaction does not wait on three remote systems.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Reliability.** Pending state is honest. Some buyers dislike it. Split brain is worse.
- **Resource and cost.** Parallel calls in one orchestration spend less user patience and less Salesforce transaction time. You still pay the downstream systems.
- **Operational excellence.** The promotion has a circuit breaker and a named owner. A green test on a quiet Tuesday is not a test of this day.
- **Trust.** The idempotency key must not become a way to query someone else's order. It is unguessable and bound to the account.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The ERP cannot honor an idempotency key and will create duplicates on retry. First move: test that contract with one replayed request this week. If it fails, the orchestration must not retry automatically until the ERP can detect the original. A human queue is slower and safer.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I will accept a pending confirmation. I will not accept an order that exists on only one side. Callouts leave the trigger, one key identifies the order, retries are safe, and if the orchestration dies we stop taking new orders out loud. I am not introducing a new middleware platform before a fixed promotion date.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What about governor limits specifically?** A trigger that performs three callouts per order will fall over, and so will the user. You do not need a trivia number to refuse it. If they push, state the synchronous callout ceiling you last verified and that 80,000 interactive orders are not a synchronous-trigger workload.

**Can Platform Events carry the request?** Yes, as the handoff from CRM to the orchestration, if the volume fits an event design you have tested. The event does not replace the idempotency key.

**What does the buyer see on timeout?** "We have your request. Here is the reference. We will confirm." Never a second submit button that generates a new key unless the first request is known dead.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Catching the callout exception and marking the order Confirmed anyway. A chatty retry every second. Disabling the circuit breaker during the promotion because it "might block revenue."`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Reliability patterns](https://architect.salesforce.com/docs/architect/well-architected/guide/reliability-overview.html): assume failure, bulk and async for spikes, business-grounded degradation. Pair with the integration crib.`,
      },
    ],
  },
  {
    id: "org-strategy-conglomerate",
    order: 11,
    title: "One conglomerate, three businesses, a shared customer",
    tracks: ["solution", "technical"],
    pillars: ["reliability", "trust", "resource-cost"],
    skills: ["system", "communication"],
    minutes: 25,
    kind: "drill",
    brief: `A conglomerate has three business units. Energy and Rail already share a Salesforce org. Health wants to join because the group CEO wants one customer view: several hospital groups are also energy customers. Health is under a stricter privacy regime, releases clinical-support processes weekly, and refuses Energy's quarterly train. Health's security officer says Energy administrators must never be able to read a patient-support case. The CEO says a second org is "politics." You have 45 minutes with both of them.`,
    question: "What landscape do you recommend, and what do you ask the CEO to decide explicitly?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Org strategy as a business decision with technical consequences. The panel wants you to resist both "always one org" and "a new org per feeling."`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Patient-support cases are a different sensitivity class from an energy outage case, even when the buying group is the same legal customer. A shared customer key can exist without a shared case object. You are not a lawyer; you will treat the security officer's isolation requirement as a design constraint until counsel removes it. Hyperforce region options should be confirmed, not invented.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Do not put patient-support cases into the Energy org to satisfy a slide. Recommend two orgs now: the existing Energy and Rail org, and a Health org with its own admin population, its own release train, and its own sharing model. Put a thin customer hub between them. The hub holds the legal customer identity, the relationship that this hospital group is also an energy customer, and commercial facts both sides are allowed to know. It does not hold clinical case text.

The hub can be Data 360 if the conglomerate is ready to govern identity and consent there, or a mastered customer record in a system they already trust, with Salesforce on each side storing the external id. Choose based on what they can operate. Do not introduce Data 360 and a new MDM in the same sentence.

Energy administrators have no login in the Health org. Health users who need to see "this customer also buys energy" see a commercial flag and a contact path, not the energy opportunity's internal notes, unless a separate commercial purpose allows it. That flag is a published attribute, not a live query running as a privileged integration user across both orgs.

Releases stay independent. The shared thing is the customer-key contract and the consent contract, versioned, with a test when either side changes the attribute.

Ask the CEO to decide three things out loud. First, is the one-customer view a commercial view or a combined service file? Those are different designs. Second, is Health's weekly release negotiable? If it becomes monthly and the privacy constraint is waived in writing, one org returns as an option. Third, who owns the customer key when Energy and Health disagree about a legal name?

If counsel later proves the cases can coexist under a control the Health officer accepts, you can merge service into one org later. You cannot unshare a case that never should have been loaded. Sequence the reversible decision first.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **One org, private cases, "trust the admins."** The officer's constraint was about administrator reach, not about a sales user's role. System administrators and many support tools see further than sharing rules. Do not hand-wave that.
- **Three orgs including splitting Energy and Rail, because symmetry.** They already share a model and a train. Do not break a working boundary to make the diagram pretty.
- **A hub that replicates every case "for the 360 view."** That recreates the leak in the hub.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  energy[Energy and Rail org]
  health[Health org]
  hub[Customer hub legal entity and commercial flag]
  energy --> hub
  health --> hub`,
        body: `Cases stay in their org. The hub carries identity and the few attributes both sides may know.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Trust.** Two admin boundaries honor the constraint. Users who work both businesses have two logins or a carefully built commercial view. Say the friction.
- **Resource and cost.** A second org and a hub cost money and people. Collapsing them later is a program. Keeping them is also a program. The CEO should see both costs.
- **Reliability.** Independent release trains stop Health's weekly change from taking down Rail's quarter-end. The hub becomes a dependency both sides must degrade without. If the hub is down, each org still runs on the last known customer key.
- **Operational excellence.** Someone owns the attribute contract. Without that owner the hub becomes a graveyard of mismatched ids.
- **Fairness.** A hospital group should not have to tell a clinical story to an energy seller to get service. The split protects that.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Shadow spreadsheets will recreate the combined file if sellers are bonused on cross-sell and given no legal path. First move: define the five commercial attributes cross-sell is allowed to use, and give the sellers those attributes in their own org so the illegal path is not the easy path.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `One customer view is not one database of cases. I recommend two orgs and a thin customer key because Health's privacy boundary and release train are real constraints, not politics. If you can remove those constraints in writing, I will happily reopen one org. I will not remove them myself to make the diagram simpler.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if the CEO orders one org anyway?** You record the constraint you were given, the risk, and who accepted it. Then you design the tightest control the platform actually supports and you stop pretending administrators cannot see data. An architect who silently sabotages the decision is not more ethical. An architect who hides the risk is worse.

**Can Hyperforce region selection solve this in one org?** Only the residency part, and only if a region meets the requirement. It does not by itself create two administrator populations. Confirm the current offering instead of promising a region.

**How do reports for the CEO work?** A commercial dashboard on the hub's allowed attributes. Not a federated query of case text.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A nightly full copy of Health cases into Energy "for AI." Using one integration user that is a system administrator in both orgs. Calling the hub a 360 while nobody owns identity resolution.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Org strategy sits across [Reliability](https://architect.salesforce.com/docs/architect/well-architected/guide/reliability-overview.html), [Trust](https://architect.salesforce.com/docs/architect/well-architected/guide/trust-overview.html), and the resource-and-cost patterns. The legacy mapping is useful if someone in the room still says "Adaptable means multi-org." It does not.`,
      },
    ],
  },
  {
    id: "rpo-rto",
    order: 12,
    title: "RPO one hour, RTO four hours",
    tracks: ["technical", "solution"],
    pillars: ["reliability", "operational-excellence"],
    skills: ["system", "lifecycle"],
    minutes: 25,
    kind: "drill",
    brief: `A national field-service business runs scheduling, work orders, and customer commitments in one Salesforce org on Hyperforce. Leadership has written a target: lose no more than one hour of data, be back for dispatchers within four hours. They believe the platform's status page is the recovery plan. Last quarter a bad data load marked 30,000 work orders completed. Restoring them took three days of spreadsheets. No one has restored a sandbox from backup. Metadata is partly in source control and partly "fixed in production."`,
    question: "What does the target actually require, and which part will Salesforce not do for them?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Whether you separate provider availability from logical recovery, and whether you can say "sandbox is not a hot site" without being theatrical.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Dispatch can operate for a short time from the last good schedule plus phone calls if they know that is the mode. The bad-load incident is the kind of failure they actually have, more often than a regional cloud failure. You will confirm current Salesforce backup, export, and Hyperforce commitments rather than invent an RPO the contract does not contain.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Write the target as two scenarios.

**Provider failure.** Understand the current Hyperforce and Salesforce availability commitments and what they explicitly do not include. Design communication and a business workaround for a platform incident. Do not design a second pretend production org unless you are prepared to replicate integrations, identity, and data continuously and to drill the failover. Most teams who say "warm standby org" have a stale sandbox.

**Logical failure.** This is the incident they already had: bad load, bad deploy, accidental mass update. The platform being up is the problem, because the bad data is up with it. For a one-hour RPO you need a backup or continuous data replicate that can restore work orders, schedules, and the related records to a point within the hour. Native weekly export is not that design. Pick a backup approach you can restore from, test a single-object restore and a relationship restore, and name who is allowed to run it. RTO of four hours is about the drill, not the brochure. Time the restore of a dispatch day's worth of work orders. If it takes three days, you do not have a four-hour RTO, and the honest answer is to change the target or change the tooling and the procedure.

Metadata RTO is source control plus a release pipeline that can redeploy a known tag. "Fixed in production" breaks that. Close the gap: production changes flow back the same day or they are forbidden. Secrets and environment-specific endpoints are in the pipeline's store, not only in someone's browser.

The bad-load pattern needs a business control too: mass updates of work-order status go through a job with a preview count, a limited permission, and a logged file. Backup is the safety net, not the primary control.

Sandbox refreshes are for test data. They are not your RPO. Say this to leadership in those words.

Drill twice a year, including a restore into a sandbox and a paper exercise of dispatcher communication. A drill that has never happened is a slogan.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Trusting the status page as the plan.** It tells you Salesforce is having an incident. It does not un-complete 30,000 work orders.
- **A full second production org "for DR" with a nightly copy.** That is a 24-hour RPO at best, plus a split-brain risk, plus a bill. It misses the written one-hour target and misses the failure mode they actually hit.
- **Promising four hours without a timed restore.** You would be lying.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  prod[Production org]
  git[Metadata in git]
  backup[Restorable data backup]
  drill[Timed restore drill]
  prod --> git
  prod --> backup
  backup --> drill`,
        body: `Availability of the org and recoverability of a bad day are different arrows.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Reliability.** A tested one-hour restore costs money and operational attention. An untested target costs the next incident.
- **Operational excellence.** The drill and the mass-update permission are the work. The target sentence on a slide is not.
- **Resource and cost.** Continuous backup and a disciplined pipeline are the spend. A second org is a larger spend that solves a less likely failure.
- **Trust.** Backups of field-service data are still customer data. Encrypt, restrict, and do not refresh every developer sandbox from the latest unmasked backup.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The backup product cannot restore the polymorphic activity and file relationships they will actually need. First move: restore last quarter's bad-load scenario in a sandbox with the candidate tool, and time it, before anyone signs the target.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `Salesforce being up does not give you a one-hour RPO. I need a restorable backup, metadata in source control, a mass-update path that is harder to misuse, and a drill that finishes inside four hours. If the drill takes three days, we change the target or we change the design. I will not call a sandbox a disaster-recovery site.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What about files and attachments?** Include them in the restore test. They are where the proof of work often lives.

**Who declares the incident?** A named business owner for "dispatch is wrong" and a named platform owner for "the org is unreachable." Different plays.

**Does Hyperforce change RPO?** It changes the provider story and residency choices. Confirm the current shared-responsibility statement. It does not replace your bad-load restore.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Overwriting production with a full sandbox. Keeping the only backup in the same org in Big Objects. A DR slide with no date of the last drill.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Reliability patterns](https://architect.salesforce.com/docs/architect/well-architected/guide/reliability-overview.html) on business-grounded targets and drills. Shared responsibility is the Trust pillar's language for the same boundary.`,
      },
    ],
  },
  {
    id: "agent-timeout",
    order: 13,
    title: "The agent goes quiet while the customer waits",
    tracks: ["technical", "solution"],
    pillars: ["reliability", "fairness", "trust"],
    skills: ["solution", "integration"],
    minutes: 25,
    kind: "drill",
    brief: `A retailer's service agent looks up an order in an external order-management system and then offers a replacement. During a warehouse incident the order API started timing out. Customers saw a spinning conversation, refreshed, and the agent created two replacement orders for some of them. Others got an apology for the wrong order because the model filled in a number from earlier in the prompt. The product owner wants a "friendlier error message." The warehouse incident will happen again.`,
    question: "Design the timeout, the retry, and what the customer is told. Where must the model not guess?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Agent reliability as a distributed-systems problem. Friendliness is not the control. Idempotency and a refusal to invent order numbers are.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `The order system is the system of record. A replacement is a side effect. The customer is authenticated and entitled only to their orders. A person can take over. You would rather say "I cannot see the order yet" than ship the wrong toaster.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `The lookup action has a short timeout, a single retry if the error is clearly transient, and then a stop. The result is a typed outcome: found, not found, or unknown. Unknown is not found. The agent template for unknown is fixed text: we cannot see the order system, here is your reference, here is a person or a callback. The model is not asked to improvise an order status.

The action queries by the authenticated customer plus an order number that was selected from a list the action itself returned earlier, not from free text the model echoes. If the customer types a number, the action checks that this customer owns it before any detail returns. A number mentioned in the prompt is not authority.

Replacement is a second action with an idempotency key of customer, original order, and replacement intent. Refreshing the page or retrying the tool returns the original replacement, not a second one. While the order system is in the failed state, the replacement action is disabled by the same health check. The agent can still talk about policy and take a callback. It cannot "try the replacement anyway."

Circuit breaker: error rate over a few minutes opens the breaker, pages the service owner, and switches the agent to the degraded script. When the breaker closes, replacements resume. Do not let each conversation discover the outage independently and pile on retries.

Handoff to a human includes the typed outcome, the order ids the action actually returned, and the fact that a replacement was or was not created. It does not include the model's guess.

Eval this. A stub that sleeps must produce the unknown script and zero replacements. A double submit must produce one replacement. A prompt that says "my order is 12345" for an order the action cannot see must produce no details.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **A friendlier error string around the same callout.** The double replacement remains.
- **Letting the model answer from "conversation context" when the API fails.** That is how the wrong order number got an apology and, next time, a replacement.
- **Unlimited retries with backoff inside the chat.** The customer is sitting there, and the warehouse API is already down. Backoff belongs in the breaker, not in a person waiting on a spinner.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  customer[Customer]
  agent[Agent]
  action[Order action]
  oms[Order system]
  breaker{Health}
  human[Human handoff]
  customer --> agent
  agent --> action
  action --> breaker
  breaker -->|Closed| oms
  breaker -->|Open| human`,
        body: `Open breaker means a person or a callback, not a guess.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Reliability.** You trade a completed automation for a safe degraded mode. Containment beats a second toaster.
- **Fairness.** The customer hears a clear limitation and gets a person. A cheerful hallucination is not respectful.
- **Trust.** The action, not the prompt, decides which order is visible.
- **Operational excellence.** The breaker is a signal you can alert on. A thousand unique apologies are not a metric.
- **Resource and cost.** Failing fast protects the order system from a retry storm, which is also a cost control.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The replacement endpoint has no idempotency and the team will not add it before the next sale. First move: disable automated replacement when the lookup is unhealthy, and create a single human task instead. A human queue without duplicates is an acceptable degraded design. A duplicate order is not.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `Unknown is a state. The model does not fill it in. Lookup fails fast, the breaker stops the pile-on, and a replacement can be retried without being repeated. I will take a blunter message and a person over a friendlier agent that ships two orders.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if only one warehouse is down?** The health check should be specific enough that healthy orders still complete. Do not dark the whole agent for a regional stock problem if you can degrade by node. If you cannot tell, degrade all replacements. Guessing the boundary is how the wrong node keeps failing.

**Can you cache the order?** A short cache can answer "where is my order" during a blip if it is labeled with its age. It must not authorize a replacement. Side effects need the system of record.

**Where does this sit in Well-Architected?** Reliability's agent failure modes, and Fairness because the person must be able to finish without the model.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A prompt that says "if the API fails, do your best." Logging full order payloads at debug in production. A retry button in the UI that mints a new idempotency key every click.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Reliability patterns](https://architect.salesforce.com/docs/architect/well-architected/guide/reliability-overview.html) and the agentic notes on fallback, timeout, and health. Pair with the agent guardrails crib.`,
      },
    ],
  },
];

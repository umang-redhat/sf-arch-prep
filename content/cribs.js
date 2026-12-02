export default [
  {
    id: "integration",
    title: "Which integration pattern",
    summary: "Pick the pattern from latency, volume, and who is waiting. Not from the tool you already own.",
    body: `Read the official pattern set before you rehearse this: the Architecture Center's integration guidance, and the [Data 360 integration patterns](https://architect.salesforce.com/docs/architect/fundamentals/guide/data360_integration_patterns_and_practices.html) when the store is not only CRM.

Ask, in order:

1. Who is waiting on the answer, and for how long?
2. What is the system of record for each field?
3. How many records, how often, and how bursty?
4. What happens when the other side is down or slow?
5. Is this a business message, a record-change feed, a file, or a screen that only needs to display foreign data?

Then choose:

- **Request and reply** when a person or a committed transaction cannot continue without the response. Keep the payload narrow. Put a timeout and a user-visible fallback on it. Do not do this from a trigger at volume.
- **Fire and forget** when the sender should not block and a later consistent state is acceptable. Use an event or a queue. Make the consumer idempotent.
- **Batch data sync** when the grain is a population, not a click. Bulk API on the Salesforce side, off-peak where the business allows, external IDs, a reconciliation report.
- **Call-in** when the other system is the one that knows the moment. Same rules: authenticate, scope, idempotency, back-pressure.
- **UI mashup or virtualization** when copying the data would create a second, stale system of record. Salesforce Connect or an external render is for display and light interaction, not for heavy CRM automation on foreign rows.
- **Change Data Capture** when Salesforce record changes must flow out as data. **Platform Events** when you are publishing a business fact that is not "a row changed."
- **Zero-copy or federation** when Data 360 or the warehouse should query in place. Copy when the consumer needs an operational row inside CRM.

Middleware earns a box when you have several systems, a transformation that should be shared, or a need for central retry, tracing, and throttling. One stable REST call between two systems does not require a platform to justify itself.

Always say: external ID, idempotency key, dead letter, owner of the failed row, and what "success" means if 4% of the batch fails.

> Confirm current API and event allocation on the limits cheat sheet before you quote a daily number. The decision rarely depends on the exact ceiling. It depends on whether the design is per-click or per-population.`,
  },
  {
    id: "sharing",
    title: "Sharing and external users",
    summary: "Private by default. Open access in a layer you can name. External users are not a checkbox on the internal model.",
    body: `Say the layers in order, because interviewers listen for whether you collapse them:

1. **Object permission and field-level security.** Can this user know the object and the field exist?
2. **Organization-wide default.** The floor for records. Prefer Private when the record is customer, financial, or employee-sensitive. Public Read/Write is a decision you defend, not a starting point you forget.
3. **Role hierarchy,** only if "grant access using hierarchies" should apply. A deep hierarchy on a large object is a sharing-calculation machine.
4. **Sharing rules, teams, groups, manual shares, Apex managed shares.** Rules for populations. Teams for ad-hoc collaboration. Apex only when the rule cannot see the logic.
5. **Implicit parent access** from detail records and some child relationships. This is where "the partner can see the account" surprises people.
6. **View All and Modify All.** A bypass. Rare, owned, reviewed.
7. **Experience Cloud specifics.** External org-wide defaults, sharing sets for licenses that use them, partner roles under the account for partner users, guest-user access locked down to explicit named access. Do not describe "the community" as one security model.

Questions you ask before you draw:

- Who must never see this record, even if it would be convenient?
- Is the access rule based on ownership, account, territory, a junction, or a fact that changes every transaction?
- Internal and external users in one org: what is the external user's account scope?
- Will a bulk ownership change or a role move recalculate millions of rows?

Apex managed sharing is justified when the criteria are not expressible in a rule, or the population is exception-driven and must be recalculated by code you can test. It is not justified because the team prefers Apex.

> Profiles hold the license-shaped baseline. Permission sets and permission set groups hold the job. Muting permission sets take access away inside a group. Cloning profiles per team is how the org becomes unauditable.`,
  },
  {
    id: "ldv",
    title: "Large data volumes",
    summary: "Design the grain, the owner, and the query before you ask for an index.",
    body: `Large data volume starts where ordinary screens, shares, and loads stop being obviously fine. Think millions of children, not a big spreadsheet.

The three skews:

- **Ownership skew.** One user owns a huge population. Role and sharing changes recalculate for a long time. Integration users cause this when they own every row they load.
- **Account or parent skew.** One parent has a huge number of children. Updates lock and time out.
- **Lookup skew.** Every child points at one "Unknown", "Default", or "Corporate" record. That parent becomes a lock hotspot.

Selectivity is the other half. A filter that cannot use an index becomes a scan, and the platform will protect itself by failing or timing out. Custom indexes help high-cardinality fields you actually filter on. They do not rescue leading wildcards, negation, "not null" puzzles, or non-deterministic formulas.

Tools, in the order you should reach for them:

1. Change the grain. Do not store a row the business will never open inside CRM.
2. Distribute ownership. Give the integration a narrow running user for access, and assign business ownership deliberately.
3. Archive cold history to a store that matches the access pattern. Big Objects are for holding huge, rarely queried history with a rigid key, not for a flexible reporting table.
4. Selective filters, standard indexed fields first, custom indexes when the field is a real predicate.
5. Skinny tables only as a Salesforce-managed acceleration for a hot, narrow query. You do not create them yourself, and you do not bet the design on getting one approved this sprint.
6. Deferred sharing calculation around a bulk load, then one recalculation.
7. Related lists and reports that are bounded by date or status. Move heavy aggregation to CRM Analytics, Data 360, or the warehouse.

> Salesforce has long published skew guidance on the order of ten thousand children under one owner or parent. Treat that as a warning light, and confirm the current large-data documentation before you cite it as a limit.

Test with a partial sandboxes load that matches the hot shape: one oversized parent, one integration owner, the real filter. A full copy that nobody is allowed to query is not a test.`,
  },
  {
    id: "identity",
    title: "Identity",
    summary: "Employees, partners, customers, integration users, and agents are different identities. Do not collapse them.",
    body: `Draw five identities before you pick a protocol:

- Employee
- Partner
- Customer
- Integration or middleware
- Agent user, when an autonomous or customer-facing agent must not run as a human

For employees, single sign-on against the corporate identity provider is the default. MFA is not optional because the network is private. Just-in-time provisioning is acceptable when attributes are stable and you would rather create the user at first login. SCIM, or an equivalent governed lifecycle, is what you want when starters, movers, and leavers must be right even if the person never logs in. JIT that never deprovisions is how contractors keep access.

Partners often have a different identity provider, or none. Decide whether the partner user is a named person with a partner role under the account, or a shared mailbox identity. Shared mailbox identities are almost always the wrong answer. They destroy audit.

Customers on an experience are usually a low-privilege external license, scoped by account or by a sharing set. Social login is a convenience, not a proof that they may see a claim or an invoice. Step up when they reach money or personal data.

OAuth, said simply:

- User in a browser, confidential server: authorization code.
- Public client, including a mobile or single-page app: authorization code with PKCE.
- Server to server, no user at the keyboard: JWT bearer or the client-credentials flow Salesforce supports for that integration. Confirm the current recommended server flow before you name it.
- Do not recommend the username-password flow.

Every connected app has an owner, a minimum scope, a callback you can explain, and a way to revoke it. The integration user holds the permission set for that flow and nothing adjacent. Named Credentials hold the secret so the secret is not in code or in a named credential's less-governed cousin pasted into a flow.

Agent users follow the same rule. A customer-facing agent runs as a dedicated user whose permission set is the ceiling of what the customer can reach through the agent. An employee copilot runs as the employee, so it cannot see more than that employee. "Without sharing" so the agent is smarter is a defect.

> Session timeouts, login hours, and high-assurance sessions matter when the data is regulated or the action is privileged. They are not the sharing model.`,
  },
  {
    id: "data-platform",
    title: "CRM, analytics, Data 360, warehouse",
    summary: "Put the operational row where the work happens. Put the unified profile where identity and activation happen. Do not make every store a system of record.",
    body: `Sort the question by the job of the data, not by the product you want on the slide.

**CRM (Sales, Service, Industry clouds)** holds the operational record a person or an agent acts on today: the case, the opportunity, the entitlement, the work order. It is a poor home for clickstream, a ten-year immutable history, or a 360 profile stitched from ten systems.

**CRM reports and list views** are for operational queues a user opens. They fall over when the filter is not selective or the row count is an analyst's extract. Do not "fix" that with a wider permission.

**CRM Analytics** is for governed analytical apps on Salesforce-shaped data, especially when the user is still in the CRM workflow. It is not automatically the enterprise warehouse.

**Data 360** (the current name; Data Cloud is the former name) ingests or federates data, lands raw data in data lake objects, maps it to data model objects, resolves identity, calculates insights, builds segments, and activates them. It also grounds agents on structured profiles and unstructured content. It should not become the system of record for an order the ERP already owns, unless you are prepared to run order management there.

**The warehouse or lakehouse** remains the place for enterprise history, finance-grade reporting, and data science that is not tied to a Salesforce activation. Zero-copy exists so you do not have to pick "copy everything" or "see nothing." Copy when freshness, transformation, or an operational consumer inside Salesforce requires a local row. Federate when the source should stay put.

A decision you can say in one breath:

> If a service agent updates it, it lives in CRM. If marketing must recognize the same person across web, store, and service, resolve that identity in Data 360. If finance closes the books on it, it stays in the finance system and you consume it. If an executive dashboard needs history the CRM will never store well, model it in the warehouse and only push the exception back.

Consent and deletion have to be designed across all four. A unified profile that cannot honor a deletion is not a customer view. It is a liability.`,
  },
  {
    id: "org-strategy",
    title: "One org or several",
    summary: "A second org is a second identity, integration, reporting, and operating model. Buy it only for a constraint one org cannot carry.",
    body: `Default to one org when the customers overlap, the security model can be expressed, and the business can live with one release train. Then list the constraints that actually force a boundary:

- A regulatory or residency rule that the org's hosting and data handling cannot meet. Hyperforce region choice is part of the design, and it is not the same thing as a second org. Confirm current region and commitment options rather than inventing a region map.
- Security or legal isolation that sharing cannot honestly enforce, including a hard requirement that one administrator population must be unable to reach the other data.
- A business unit whose release cadence, package, or customization would continuously break the others.
- An acquisition you must operate now and integrate later, with a dated plan to converge.

Hub-and-spoke is a compromise: a hub for the shared customer and shared process, satellites for a unit that cannot live in the hub yet. The hub does not remove the need for identity, a canonical customer key, and a report that someone owns.

What you must say about the cost, without quoting a price:

- Users who work in two places need two identities or a deliberate experience that hides the seam.
- Reporting becomes an integration project.
- Shared configuration drifts unless someone owns a template.
- Master data and consent fork.
- Support, backup, and the center of excellence scale sideways.

A merger in a quarter can promise a shared view of customers and a plan. It cannot honestly promise a finished single org. Sequence: identity and account matching first, then the process that loses money if it stays split, then the long tail of historical cases.

> Sandboxes are not orgs in this conversation. They are environments of an org. Say that out loud if the room is mixing them up.`,
  },
  {
    id: "build-buy",
    title: "Build, buy, or keep",
    summary: "Choose the operating model, not the demo. Record the exit.",
    body: `Score the capability, not the logo. Five questions:

1. Is this capability core to how this business competes, or is it table stakes done in a specific way?
2. Does a Salesforce product already cover the requirement with configuration the team can upgrade?
3. What would we staff forever if we build it? Not the project team. The team in year three.
4. What does the product assume about data model, licenses, and release cadence?
5. How do we leave? Data export, contract, and the processes welded to proprietary objects.

Buy, or rather adopt the platform product, when the process is common, the product is close, and the business will accept its shape. Configure before you code. Code the exception, not the spine.

Build when the differentiator is real, the product would be bent until it cannot be upgraded, or the operational system of record must remain somewhere else and Salesforce is only the front door.

Keep the incumbent when replacement cost is mostly risk and the pain is integration or usability at the edges. Put a dated review on that keep decision so it does not become folklore.

Write an architecture decision record: context, options, decision, consequences, and the assumption that would reopen it. Cost is one input. A total cost you invented in the room is not. Say which costs are licenses, which are people, and which are the cost of being wrong.

Quote-to-cash, field service, and document management are the usual traps. The crib answer is the same: name the system of record for price, inventory, entitlement, and the signed file before you name the cloud.`,
  },
  {
    id: "agents",
    title: "Agent guardrails",
    summary: "Bound the job. Bound the data. Put consequential actions behind a checkpoint the model cannot talk its way past.",
    body: `Use the [agentic trust guidance](https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise-trust.html) as the source. Vocabulary on the product moves; the control objectives do not. Confirm whether the current product says topic or subagent before you correct someone in an interview. The design point is the same: a bounded unit of work, with a description used for routing, a small set of actions that do not overlap, and instructions for behavior inside that bound.

Design rules:

- One agent is not the front door to the whole CRM. Split jobs that have different data, different risk, and different humans.
- Descriptions route the request. Overlapping action descriptions make the agent guess.
- The action runs with a user's privileges or with an agent user's privileges. Pick deliberately. Employee assistance runs as the employee. A customer on the web runs as a dedicated agent user whose permissions are the ceiling.
- Ground from approved knowledge and from records the identity may see. Do not paste a warehouse into the prompt.
- The Trust Layer handles model-call concerns such as toxicity filtering, known injection filtering, zero retention with the model provider, and audit of the inference. It does not replace sharing, field-level security, or your decision about what the action does with the answer. Do not claim it masks every agent path the same way it masks an embedded prompt template; check the current page, because that distinction is now documented.
- Prompt injection is an access-control test. The action re-checks the record, the customer match, and the allowed operation. It does not obey the text.
- Human oversight for a consequential action is a Flow or other workflow checkpoint before the action, not a sentence in the instructions. Use it for money, external communication, regulated data, and anything irreversible.
- Idempotency keys on side effects. Timeouts and a handoff to a person with the transcript and the records used. A kill switch. Evals before production. A gradual rollout.
- Disclose that the speaker is an agent, and keep a path that does not depend on the model.

Say what you will not automate even if the demo looks good: deny a claim, terminate a contract, change a credit decision, or reveal data the running identity cannot open in the UI.`,
  },
  {
    id: "delivery",
    title: "Environments and releases",
    summary: "Source control is the system of record for metadata. Each environment has a job. Production is not where you find out.",
    body: `A large program in one org usually needs:

- A developer sandbox or scratch org per stream of work.
- A shared integration sandbox where streams meet.
- A full or partial copy used for performance and data-shaped tests, with masked data and a named owner.
- A staging sandbox that rehearses the production cut, including the manual steps you wish you did not have.
- Production, with a hotfix path that merges back into the main line the same day.

Source of truth is git, not the org you last edited. Unlocked packages pay off when team boundaries are real and the metadata graph can be split. They are overhead when one team owns one coherent app. Change sets are a bridge, not the operating model.

Tests you should be able to name:

- Apex and flow tests for the rules you coded.
- A data test at a realistic shape for the hot object.
- An integration contract test against a stub and, on a cadence, against a non-production peer system.
- A security test: a user who must not see the record, an external user, and the integration user.
- A release test that includes the sharing change or the permission change, not only the feature.
- For an agent: a set of evals for routing, refusal, and the side-effecting action, plus a test that the human checkpoint actually blocks.

Observe from the first release: login and access failures, integration success and dead letters, batch duration, row-lock errors, API consumption against a budget, and agent handoff rate. Event Monitoring is the usual place those signals start. Alert on the budget crossing a line, not on the morning the limit is already spent.

When a release hurts users, the first hour is contain and restore: identify the change, back it out or correct the access, communicate the blast radius. The next day is the review: why the test did not include that user, and what gate would catch it. Blame is not an architecture output.

> Confirm current sandbox allocations and packaging options before you promise a count. The shape above is the argument. The SKU is a fact you look up.`,
  },
  {
    id: "gtm",
    title: "SaaS go-to-market",
    summary: "Name the writer for the account, the subscription, usage, and the invoice before you name a cloud.",
    body: `Use the GTM section as the long form. This is the list you can run in the room.

1. What is the account? One company, matched before a second insert. A trial is not a second account.
2. What is an opportunity? A forecastable commercial event. Not a signup, not a click, not a billing correction.
3. Who writes the subscription you must renew? The contract or asset, not a cloned opportunity.
4. Who writes usage? The product. Salesforce gets a summary.
5. Who writes the invoice? Billing. The ERP posts it. A flow in Salesforce is not a ledger.
6. Are new logo, expansion, and renewal the same stage model? They are not.
7. Can two teams both book the same dollars? No. Influence is a split. Retention is calculated once, from billing.
8. Does a price change tonight rewrite an open quote or a signed contract? List price can move. An offer and a contract do not, unless you designed that and said so.
9. What is release one? One motion that round-trips. Not "Sales Cloud is on."

As of Salesforce's July 2026 statement, Salesforce CPQ is end of sale, not end of life. New investment sits in Revenue Cloud, and billing is its own module. Confirm what the company owns before you treat the names as aliases. Do not quote a price.`,
  },
  {
    id: "release",
    title: "Release shape",
    summary: "The architect chooses the train. A tool executes it. One org does not need three DevOps products.",
    body: `Use the environments crib for the sandbox picture. This is the decision a DevOps architect is hired to make.

1. **Who is allowed to change production, and from where?** Git is the source of truth. A click in production is an incident, then a hotfix that merges back the same day.
2. **What is the unit of change?** One repo is enough when one team owns one coherent app. Unlocked packages pay off when two teams must release on different days and the metadata can actually be split. A package you cannot explain is overhead.
3. **Which branching story matches the team?** Trunk-based, with short branches, when you can integrate daily. Git Flow when a release train is real and hotfix and feature must not share a line. Feature branches that live for a quarter are neither.
4. **Pick one pipeline.** Copado when the org is the center and you want environment management in that ecosystem. Gearset when the job is a clear diff and a governed deploy. Salesforce DX on the company's existing runner (Azure DevOps, GitHub Actions, Jenkins) when Salesforce should join a standard the rest of the company already runs. Owning all three is how nobody knows which deploy won.
5. **What must the rehearsal include?** The permission change, the sharing change, and the data shape. A metadata deploy that never ran as the user who will click is not a release test.
6. **Where does middleware sit?** MuleSoft, or any bus, when several systems share a transformation, a throttle, and a trace. One stable REST call between Salesforce and one peer does not need a platform to justify itself.

Change sets are a bridge off an org you do not yet trust in git. They are not the operating model.

The architect writes the decision: environment purpose, package boundary, branch, tool, hotfix path, and the test that would have caught the last outage. A release engineer runs that decision. Generating a pipeline with an assistant does not choose it.

> Confirm current sandbox and packaging options before you promise a count. Do not quote a tool price.`,
  },
  {
    id: "industry",
    title: "Industry clouds",
    summary: "Use the industry object for the relationship it already models. Leave the balance in the system that posts it.",
    body: `An industry cloud is a data model and a set of processes on top of the platform. It is not a reason to ignore sharing, and it is not six products you must recite.

**Financial Services Cloud is the worked example**, because it is the screen that shows up most often. Use the objects it already has:

- Person Account for a human who is also a customer. A business account remains a business.
- Household or Group for the people who belong together. Do not invent a custom junction that copies it.
- Account-Contact Relationship when one person has a role on more than one account.
- Financial Account and Financial Holding for the product the customer holds. The balance the bank will stand behind stays in core banking, policy admin, or the loan system. Salesforce holds the relationship and the last interaction.
- Interaction Summary and Action Plan for the work a person does next. A case is still a case when the work is a complaint or a request, not a substitute for the financial account.

Extend with a field or a child when the fact is yours and the industry object has nowhere honest to put it. Clone Financial Account into a custom object because a vendor file used different words, and you now have two books.

The same rule, said once, for the others:

- Health and Life Sciences: the clinical or trial system remains the system of record for the protected fact. Salesforce holds the relationship, the consent you are allowed to store, and the operation the user performs.
- Automotive, Consumer Goods, Loyalty: the industry object owns the vehicle, the retail execution, or the point balance it was built for. A custom object that duplicates it will drift at the next release.
- Manufacturing and field service: the work order and the asset live where the technician's process lives. Do not rebuild dispatch in a case.

**OmniStudio** (the guided UI that came with Vlocity industries) is the right spine when that industry cloud already runs on it and the user needs a guided console. Flow is the right spine for a new Sales or Service automation an admin must own. A new OmniScript whose only purpose is to avoid Flow is a second platform. Apex is the exception both of them cannot express.

Say the security out loud. Person Accounts and households widen who can see a human. Private defaults, a named allow, and a test as the user who must not see the other household are part of the design.`,
  },
  {
    id: "data360-build",
    title: "Data 360, said as a build",
    summary: "Name the lake object, the model, the identity, the insight, and the activation. A profile is not a copy of CRM.",
    body: `The data-platform crib says where Data 360 sits. This is the vocabulary a delivery interview expects. Confirm current object names before you correct someone; the jobs are stable.

1. **Ingest or federate.** A data stream lands raw data in a data lake object, or you read it in place. Copy when an activation or an agent needs a governed local shape. Federate when the warehouse should stay the master.
2. **Map to a data model object.** That is the harmonized shape. It is not a second account you edit by hand.
3. **Resolve identity.** Rules that say two keys are one person, with a review queue for the ambiguous ones. A match on email alone will merge a household.
4. **Calculate the insight.** A computed fact, on a schedule you can name. It is not a row a seller types.
5. **Segment, then activate.** A segment is a population. Activation pushes a governed slice to a channel or back to CRM as a signal. It does not insert an opportunity per person.
6. **Unstructured.** A file becomes content you can retrieve: an index, a retriever, a filter on metadata such as product, region, and effective date. The passage has an owner and a retirement date.

CRM still owns the operational row a person updates today. Finance still owns the ledger. Data 360 owns the resolved profile and the activation. If a seller can see a profile attribute they cannot see on the account, the activation ignored sharing.

> Do not quote a row ceiling or a credit rate. Say what you will not ingest: clickstream into CRM, a core-banking balance you then edit, a document with no owner.`,
  },
  {
    id: "orchestration",
    title: "Agent memory and tools",
    summary: "A conversation is not a database. An external tool is not a new privilege. A second agent is a handoff.",
    body: `Read the agent guardrails crib first. This is the part that shows up when the req says memory, delegation, or Model Context Protocol.

**Memory.** What was just said can live in the turn. A fact that changes the business is a record: a preference, a consent, a promise, a price. Write it where the running user is allowed to write it, in CRM or in Data 360. A private store the agent can read and the user cannot open in the UI is a sharing bypass. Do not put the account there to make the next answer faster.

**Delegation.** A second agent gets a job, a small payload, and the same ceiling. It does not inherit a broader user because the first agent was stuck. Overlapping descriptions make them trade the customer. The handoff the customer hears is part of the design.

**External tools.** Model Context Protocol is a way to expose a tool. Confirm whether the org has a managed connection before you invent one. Either way the tool has an owner, a least-privilege credential, a timeout, and an idempotency key if it changes money or a record. The tool's answer is data. It is not permission to update a record the running user cannot update.

**When Flow is the better actor.** The path is known, the data is in the org, and a human or a schedule should run the same steps every time: approval, assignment, a field update with a rule. An agent earns the job when the input is language and the next step depends on what was said. A discount approval written as an instruction is still not an approval. The checkpoint is the flow.`,
  },
  {
    id: "review",
    title: "What you reject in review",
    summary: "Generated code and hand-written code sit in the same review. The assistant does not get a softer bar.",
    body: `A solution architect who also leads the build is expected to reject work. Say these out loud:

- A trigger that queries or writes inside a loop, or that calls out while the user is waiting.
- \`without sharing\` so an integration or an agent can see more. Fix the running user.
- An integration user that owns every row it loads.
- A hardcoded id, a secret in a class, or a named credential bypassed with a pasted token.
- A second price calculation in Flow or Apex beside the pricing procedure or the CPQ plugin.
- An LWC that hides a button by profile name and still returns the data.
- A batch with no idempotency key and no owner for the failed row.
- An agent instruction used as the only control on a consequential action.
- Assistant-written Apex that has a happy-path test and no test for the user who must not see the record.

The review asks three questions: who can run this, what happens at ten times the volume, and what happens when the other system is down. A diagram from a model is a draft of those answers. It is not the answer.

OmniStudio, Flow, and Apex follow the same review. The guided industry UI stays on OmniStudio when that is the product. A new business rule an admin must change goes to Flow. Apex is the exception you can test.`,
  },
  {
    id: "coe",
    title: "Center of excellence",
    summary: "A template, an estimate with assumptions, and a roadmap that removes one constraint at a time.",
    body: `A center of excellence is how the second team does not invent a new org shape. It is not a slide with the logos of every cloud.

**Reference architecture.** One picture and a decision record: system of record, sharing floor, integration pattern, and what this company will not build. A second team can implement from it. An eighty-page binder that nobody opens is not a reference.

**Template.** One sales process and one case process, with an extension point for a region that has a real constraint: a residency rule, a tax fact, a channel. A full clone per country, done so each business unit feels heard, is how the template dies in month four. Harvest the second country's exception back into the template or explicitly reject it.

**Estimate.** State the assumptions: which clouds, which systems, what volume, how many environments, what is out of scope. Phases follow a slice that round-trips, then the next dependency. A number with no assumptions is not an estimate. A range you invented to sound precise is worse. Say what would move the number: another system of record, a data migration you have not seen, a language you have not staffed.

**Roadmap.** Three to five years is a sequence. Year one makes one motion true. Later years remove a constraint you named: the legacy CPQ, the second org, the file integration. A roadmap that is the product catalog with dates on it is a wishlist.

**Proof.** A prototype uses fake data in an org you are willing to delete. The page says what you did not test: volume, the real identity provider, the user who must not see the row. A prototype that becomes production is how the shortcut becomes the estate.

**Audit.** You can check source control, the sharing review, and that there is still one pricing spine. An audit that only counts custom objects is a inventory, not a control.`,
  },
  {
    id: "certs",
    title: "Certifications as a screen",
    summary: "Each name signals a conversation you must still be able to have. Confirm the current path before you schedule a year.",
    body: `Employers use credentials as a filter. The desk does not contain exam questions. Look up the current prerequisite graph on Trailhead before you tell anyone you are "one cert away." Names move, and a composite credential is a bundle of the domain credentials it requires that year.

What the names usually signal in the room:

- **Application Architect.** You can defend a data model and a sharing design. It does not prove you have led a program.
- **System Architect.** You can defend identity, integration, and how a release ships. It does not prove you can draw a quote-to-cash boundary.
- **Certified Technical Architect.** A board review. Treat it as preferred on a posting, not as the thing this desk finishes for you.
- **Data Architect, Sharing and Visibility Architect, Integration Architect, Development Lifecycle and Deployment Architect.** The domain screens inside those bundles. Be able to speak the matching crib.
- **Platform Developer II.** The hands-on screen for a technical architect who reviews Apex. Pair it with the review crib, not with a syntax list.
- **Sales, Service, and Experience Cloud Consultant.** You have implemented that cloud's process. Still say the system of record.
- **Revenue Cloud or CPQ credentials.** The commercial screen. Say which product the credential matches. CPQ knowledge is the legacy estate. Revenue Cloud is the investment. Confirm the current credential name.
- **Agentforce Specialist and Data Cloud Consultant.** The 2026 keyword screen. They do not replace the running-user argument or the Data 360 boundary.
- **Administrator and App Builder.** A floor some product-company reqs still require. They are not a substitute for an architecture story.

When you lack the badge and you have the scar, say the adjacent work in one sentence and do not invent a project count. A credential you plan to sit is a plan. It is not experience.`,
  },
  {
    id: "recognition",
    title: "Revenue recognition",
    summary: "You make the charge types distinguishable. Finance decides when the revenue is earned.",
    body: `ASC 606, IFRS 15, and Ind AS 115 are the accountant's policy. You will hear them on quote-to-cash roles. You do not pick the recognition method in the interview.

The architect owns:

- A charge type that says whether this line is a subscription, a usage drawdown, a one-time service, or a credit.
- An asset or contract line that says what was sold, for how long, and at which price.
- An invoice event the billing system can hand to finance, with a reference back to that line.
- A credit or a cancellation that points at the invoice it changes, rather than a new opportunity.

Finance owns whether that subscription is recognized over the term, at a point in time, or against a performance obligation they have defined. If two charge types are collapsed into one product so the PDF looks simpler, finance cannot do that job. That is the defect you prevent.

Do not build a recognition engine in Flow. Do not store the general ledger in Salesforce because the ERP feels slow. Do show the commercial terms clearly enough that a billing analyst is not retyping them.`,
  },
];

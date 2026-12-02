export default [
  {
    id: "system-of-record",
    order: 27,
    title: "Customer, order, and product each have a home",
    tracks: ["solution", "technical"],
    pillars: ["reliability", "resource-cost", "trust"],
    skills: ["integration", "data", "system"],
    minutes: 25,
    kind: "drill",
    brief: `A retailer wants Salesforce to be "the customer system." Orders live in an ERP. Product and price live in a PIM and the ERP. Marketing has its own profile. Service agents in Salesforce need to see the last five orders and the product the customer means, and they sometimes correct a phone number or a shipping address. Last year both Salesforce and the ERP updated the phone, and the two values flipped all quarter. Nobody can say who owns the address.`,
    question: "Assign a system of record per noun, and design the correction path that stops the flip.",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Master data and integration together. "Salesforce is the customer system" is too coarse. The interviewer wants a field-level owner and a direction of sync.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `The ERP remains the financial order system. Agents need recent orders, not the entire ledger, in the console. A phone number can have one writer. You can change middleware mappings. You cannot merge the PIM into Salesforce this year.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Draw the nouns, not the clouds.

**Person and account identity** used by service and sales can be mastered in Salesforce if that is where the relationship is created, with an external id the others store. **Marketing engagement** stays in the marketing platform or Data 360, keyed to that id, and does not become a second writer of the billing phone. **Order, invoice, tax, and payment status** stay in the ERP. Salesforce stores the external order id and a read model of the last five orders for the console, clearly labeled with freshness. **Product and base price** stay in the PIM and ERP. Salesforce stores the sellable reference it needs, not a secret second price master.

**Phone and shipping address** get one writer each. If the agent is the person who hears the correction, Salesforce is the writer for the service phone and the shipping address, and the ERP consumes that change. The ERP does not push the old phone back. If finance must own the billing address, the agent proposes a change and the ERP accepts it, and Salesforce displays the ERP value as read-only. The defect last year was two writers. Pick one per field and publish it. "Customer" is not a field.

The read model of orders is a fire-and-forget or batch delta from ERP, idempotent on order id, not a synchronous call on every case open unless the agent is about to promise a refund. A stale badge is acceptable on the case page. A stale badge is not acceptable on a refund action, which must read the ERP then.

Conflicts: if a field arrives from the non-writer, reject it to a queue. Do not last-write-wins on the phone. Last-write-wins is the flip.

Data 360 can unify the marketing and service identities for a journey, but it should consume the mastered phone, not arbitrate it in the dark.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Bidirectional sync of the whole account.** That is the incident.
- **Move orders into Salesforce so agents do not need the ERP.** You recreate finance's system and still need the ERP.
- **Let the middleware "merge intelligently" with no owner.** Intelligence without a rule is last-write-wins with a vendor logo.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  agent[Service agent]
  crm[Salesforce identity and read model]
  erp[ERP orders and billing]
  pim[PIM product]
  agent --> crm
  erp -->|recent orders| crm
  crm -->|owned phone and shipping| erp
  pim -->|product reference| crm`,
        body: `The arrows are different directions on purpose. One field, one direction.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Reliability.** A read model can be slightly stale. A refund path cannot. You pay for a synchronous check only where you promise money.
- **Resource and cost.** You stop maintaining a second product and price catalog inside CRM.
- **Trust.** The agent's correction is auditable in the writer. The non-writer's rejection queue is also an audit.
- **Operational excellence.** The field-owner table is a living contract. Without an owner it will be "improved" back into bidirectional sync.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Billing address and shipping address will be treated as one field by someone in a hurry. First move: split them in the contract table and show two examples, a move-house and a bill-to finance change, before anyone maps a single Address node.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `Salesforce can master the service relationship and the fields an agent is allowed to correct. The ERP masters the order and any field finance must own. Product stays in the PIM. I will publish one writer per field and reject the other direction. I will not call bidirectional sync a customer 360.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if both sides create customers?** Pick a survivor for identity. New ERP-only accounts get a match rule and a human queue, not an automatic duplicate Salesforce account with a new phone.

**How fresh is the last five orders?** State a target, such as minutes via events or an hourly delta, based on what the case actually needs. Do not say real-time by habit.

**Where does the golden phone live if Data 360 is already bought?** Data 360 distributes the mastered value. It does not become a third writer.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A formula that prefers whichever timestamp is newer. Copying the full order line history into a custom object "for reporting" and then editing it. Letting marketing automation "fix" phone numbers from a form without the service owner's knowledge.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Integration pattern choice from the Architecture Center and the [Data 360 integration patterns](https://architect.salesforce.com/docs/architect/fundamentals/guide/data360_integration_patterns_and_practices.html) if a unified profile is in the landscape. The phrase to land is "one owner per field."`,
      },
    ],
  },
  {
    id: "legacy-escalation",
    order: 28,
    title: "Escalate to a claims system that takes thirty seconds",
    tracks: ["technical"],
    pillars: ["reliability", "operational-excellence"],
    skills: ["integration", "solution"],
    minutes: 25,
    kind: "drill",
    brief: `When a Salesforce case is escalated, a legacy claims system must open a claim and return a claim number. The claims API often takes 30 seconds and sometimes never answers. Agents click twice. Duplicate claims are already a complaint from the claims department. The business says the agent cannot finish the call without the claim number. The claims team says they will not change their API this quarter except to honor an idempotency key if you send one. Peak is 2,000 escalations a day, not 2,000 a minute.`,
    question: "What pattern do you use, and what does the agent see during the thirty seconds?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Request-reply versus a fake async, at human scale. The volume is not LDV. The latency and the duplicate click are the design.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `The agent does need the claim number before ending a successful escalation, but they can do other wrap-up while they wait. The idempotency key offer is real. Thirty seconds is unacceptable inside a Salesforce trigger and acceptable inside a UI that tells the truth.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `This is request-reply at the experience layer, not at the trigger. The agent clicks once. Salesforce writes an escalation record in Pending with a new idempotency key and calls the claims API through middleware or a callout that is not holding a database transaction full of unrelated work. The UI shows "opening the claim" and polls or subscribes for the result. The button is disabled while pending.

If the claims system answers, store the claim number and move to Open. If it times out, leave Pending and let the agent retry with the same key. The claims system must return the original claim, not a second one. That is the one change they agreed to. Use it. Do not invent a second key on the second click.

If claims is down, the agent sees down, not a spinner forever. The case remains escalated in intent, with a queue the claims team and the Salesforce team both can see. You do not mark the case Closed and hope.

Do not use fire-and-forget and then scrape a claim number later if the call script truly cannot end without it. Do not use a batch file. The agent is waiting, just not inside a trigger. A platform event is fine as the callback from middleware to Salesforce when the slow API finally returns, so the browser is not the only process holding the request.

Two thousand a day is a small number. Do not over-architect a streaming estate. Do spend the design on the key, the pending state, and the disabled button. Those three are the duplicate.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Callout from the trigger, agent waits on save.** You will hit timeouts and lock the case row.
- **Fire-and-forget with no number, because async is modern.** The business requirement was the number. Async that drops the requirement is not architecture.
- **A nightly batch of escalations.** The customer is on the phone now.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  agent[Agent one click]
  pending[Escalation pending with key]
  claims[Claims API]
  callback[Claim number callback]
  agent --> pending
  pending --> claims
  claims --> callback
  callback --> pending`,
        body: `Retry reuses the key. The UI state is Pending until the number exists.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Reliability.** Pending is honest. Some calls run long. Duplicate claims were worse.
- **Operational excellence.** A pending queue older than a few minutes is an alert. You can see claims being down without reading case comments.
- **Resource and cost.** You do not buy a new bus for 2,000 slow calls a day. You use the key they already offered.
- **Trust.** The idempotency key is not a guessable claim number, and the agent can only escalate cases they can see.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The claims team will honor the key only if it arrives in a header they did not document. First move: one replay test against their non-production API before you disable the old double-click path.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `The agent is waiting, so this stays request-reply. The transaction and the trigger are not. One click, one key, a pending state, and a retry that cannot create a second claim. I will not batch it, and I will not pretend fire-and-forget gives them a claim number.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if they refuse the idempotency key after all?** You still disable the double click and you do not auto-retry. A human reconciles from the pending queue. You do not silently create duplicates because the API is awkward.

**Can the agent close the case first?** Only as "escalation pending," not as resolved. Wording matters to the customer and to reporting.

**Where does middleware help?** Timeout, the callback, and not making five teams call claims directly. At this volume it is a convenience and a control point, not a religion.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A second button called "escalate again" that mints a key. Treating HTTP 504 as success. Storing the only copy of the claim number in a toast message.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Integration patterns on the Architecture Center: request-reply when a person must have the answer, implemented so the platform transaction is not the person. Reliability: a timeout is a state.`,
      },
    ],
  },
  {
    id: "legacy-cutover",
    order: 29,
    title: "Cut over from a legacy CRM without losing the week",
    tracks: ["technical", "solution"],
    pillars: ["reliability", "operational-excellence", "trust"],
    skills: ["data", "lifecycle"],
    minutes: 25,
    kind: "drill",
    brief: `A company is leaving a legacy CRM that holds ten years of accounts, contacts, opportunities, cases, and attachments. Salesforce is the target. The business can tolerate a short freeze but not a week of "do not sell." History must remain searchable. They want a rollback if the first day is a disaster. Previous test loads created duplicates because the legacy ids were trimmed, and attachments were left for "phase two," which agents noticed immediately.`,
    question: "Sequence the migration, the freeze, the delta, and the rollback.",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Migration as an operating plan. The interviewer wants external ids, load order, a delta, a reconciliation, and a rollback that is not fantasy. Attachments are part of the plan because the last team pretended they were not.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Salesforce is the system of record the morning after cutover, not before. Legacy stays readable. A Friday cutover is a choice you will challenge if Monday is their busy day. Ten years of closed cases may be archived rather than made operational, but they must be findable. Confirm current Bulk API and file-migration options rather than promising a tool brand.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Store the legacy id as an external id on every migrated object, unmodified. The trim bug was a transformation. Do not "clean" the key. Cleanse names and phones in other fields.

Load parents before children: accounts, contacts, then opportunities, cases, and the junction records. Files and attachments travel with the case and account in the same cut, at least for open business and recent history. If old binaries must lag, the agent still sees a link and a date when the file will arrive. "Phase two" with no link is how the last cutover failed.

Rehearse twice. A full load into a masked sandbox, timed, with counts and a checksum by object and by a sample of business keys. Then a delta rehearsal: the legacy system stays open, you take changes since the extract, you upsert on the external id, you do not duplicate.

Cutover window: freeze writes in legacy, take the last delta, load it, reconcile counts and the sample keys, including an attachment on an open case, then open Salesforce. Read-only legacy remains for a defined period. Users do not get both writeable.

Rollback: if reconciliation fails before you open the business, you do not open. That is the easy rollback. If you opened and the morning is a disaster, the rollback is "legacy is writable again, Salesforce becomes read-only, and any Salesforce-only writes during the open window are replayed back." That replay path has to exist before you open, or you do not have a rollback. You have a wish. Prefer a short open window and a go/no-go before the busy morning so rollback does not include a day of new pipeline.

History older than an agreed line can land in the archive store or in Salesforce with a status that keeps it out of the seller's hot list. It still uses the same external id so a later lookup works.

Duplicates from the bad test are not "close enough." Fix the key, reload the sandbox, and diff against legacy. Do not carry a known duplicate population into production and call it hypercare.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Big-bang with no freeze and bidirectional sync on day one.** You will create the flip you just escaped, on every object.
- **Attachments later, with no placeholder.** Agents will say the system lost the contract, because for them it did.
- **Rollback equals "restore a backup and hope nobody typed anything."** That is not a plan once the business is open.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  legacy[Legacy CRM]
  full[Full rehearsal]
  delta[Delta on external id]
  go[Go or no go]
  live[Salesforce writable]
  back[Legacy writable only if replay path exists]
  legacy --> full
  full --> delta
  delta --> go
  go --> live
  go --> back`,
        body: `The go/no-go sits before the busy morning. Rollback is a path you tested, not a sentence.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Reliability.** A freeze is friction. An unfrozen dual write is a duplicate factory.
- **Operational excellence.** Two rehearsals feel slow to a sponsor. They are cheaper than a bad Monday.
- **Trust.** Mask the rehearsal data. Migrating attachments means migrating whatever sensitive files people buried there. Scan and classify, do not blindly copy every binary forever.
- **Resource and cost.** Archive the cold decade if the operational org does not need it hot. Still migrate the key.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The external id is not unique in the legacy data because of the old trim, or because two systems were merged years ago. First move: a uniqueness profile of the raw key before you build anything else. If it is not unique, the migration's first product is a remediated key, agreed with the business, not a clever upsert.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `External id, parents then children, attachments with the record or a visible promise, two rehearsals, a freeze, a last delta, a go/no-go. Rollback after we open only exists if we can replay Salesforce writes back to legacy. Otherwise we do not open. I will not run both systems writable to be nice.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**How do you validate beyond counts?** Trace a business key the sponsor picks on the morning: account, open opportunity, open case, attachment, owner. Counts catch a missing file. The trace catches a wrong parent.

**What about users and permissions?** Migrate identities before data ownership, or everything lands on the integration user and you create skew and an audit mess. Owners map from a real user or a queue.

**Can you cut over by country?** Yes, if the data and the users partition cleanly. Do not do it if one account sells in both countries and both systems would be writable for that account.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Transforming the external id in place. Loading children first and patching parents later. Calling hypercare a substitute for reconciliation. Keeping both CRMs editable "for a month while people settle."`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Reliability and operational excellence: a cutover is a recovery design you run on purpose. Confirm current bulk and file-migration limits before you lock the window length.`,
      },
    ],
  },
  {
    id: "identity-resolution",
    order: 30,
    title: "One person, three channels, do not merge the household by accident",
    tracks: ["solution", "technical"],
    pillars: ["trust", "fairness", "resource-cost"],
    skills: ["data", "solution"],
    minutes: 25,
    kind: "drill",
    brief: `A retailer has store purchases with a loyalty id, a website account with an email, and service cases in Salesforce with a phone number. The CMO wants one profile to stop paying to acquire customers they already have. A trial identity resolution matched on postal code plus last name and merged two members of the same household, including one person's case about a product safety issue, into the other's marketing profile. Legal has now joined the meeting. Data 360 is already licensed. The warehouse team says they can do matching themselves.`,
    question: "How do you design identity resolution so marketing gets a useful person and the safety case stays with the right human?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Data 360 identity as a governed match, not a magic merge. The household error is the point. Fairness and privacy sit inside a data question.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Data 360 is the candidate because it is licensed and because activation and agent grounding are likely next. The warehouse can still hold history. Matching rules are a business decision with a privacy reviewer. A household is not a person. Confirm current Data 360 resolution and reconciliation behavior rather than describing a screen from an old release.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Ingest the three sources as they are. Do not cleanse away the source key. Map to the data model, then resolve identity with rules that start strict: loyalty id where it exists, then exact email, then a verified phone. Do not match on last name plus postal code. That rule is how you merged a household. If marketing wants household campaigns, build a household object on purpose, from a shared address, and keep the people distinct underneath it.

A safety case is service data about a person. It may inform a service agent who is entitled to see it. It does not flow into a marketing activation by default. Split purposes. The unified profile for marketing carries consent and engagement. The case stays in service, linked by the person key, and the marketing activation query is not allowed to use case reason as a segment. That is a purpose limitation you can actually enforce with what you activate, not only with a policy PDF.

Reconciliation of attributes: the phone the service agent verified beats the web form. Write the survivorship rule down. Do not let the last click win the mobile number a customer just corrected with an agent.

Test before you merge the production graph. A labeled set that includes the household pair from the incident, twins, shared emails at a workplace, and a person with a new email. Measure false merges, not only match rate. A high match rate that includes the safety-case household is a failure. A human reviews low-confidence matches. Auto-merge only the strict rules.

The warehouse team can compute an analytical match for insight. They should not quietly become a second resolver that feeds a different id back into activation. One resolution graph for activation, or you will email the wrong human again and not know which id did it.

Suppression and deletion hit the same graph. If the person opts out or asks for deletion, the profile and the activations that use it have to honor that. A unified id that cannot be suppressed is not an asset.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Match on name and postcode because it "increases reach."** It increases the wrong reach. You already have the incident.
- **Put all case text on the marketing profile so the CMO has 360.** That is a purpose violation and a safety problem.
- **Two competing match engines, Data 360 and a warehouse job, both activating.** You will not be able to explain a complaint.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  store[Loyalty id]
  web[Email account]
  svc[Service phone and cases]
  rules[Strict match rules]
  person[Person profile]
  house[Household on purpose]
  mkt[Marketing activation without case text]
  store --> rules
  web --> rules
  svc --> rules
  rules --> person
  person --> house
  person --> mkt`,
        body: `Cases feed the person key for service. They do not become a marketing attribute.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Fairness and trust.** You will match fewer people. You will stop emailing one household member about another's safety case.
- **Resource and cost.** You use the Data 360 you already pay for instead of funding a second resolver. The warehouse remains the historical analyst, not the activator.
- **Operational excellence.** A labeled test set and a review of low-confidence matches are the operating model. Match rate alone is a vanity metric.
- **Reliability.** Source keys survive so you can unmerge. A merge you cannot undo is not a rule you should automate.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Shared family emails will still collapse people under a "strict" email rule. First move: profile how often one email sits on two loyalty ids, and send those to review instead of auto-merge until you understand them.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I will resolve a person on identifiers that belong to one human, and I will build a household only if we mean a household. The safety case stays in service. Marketing gets consent and engagement, not case text. One graph activates. I would rather under-match than repeat the merge that put the wrong person on that case.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What does the agent see?** The service console shows the service person and the orders you are allowed to join. It does not show every raw web click unless the agent task needs it. Grounding an agent on the whole unresolved lake is how the case text leaks back out.

**Can the CMO still do a household offer?** Yes, on the household you modeled, with its own consent rule. Not by weakening the person match.

**How do you unmerge the incident?** With the source keys you preserved, a reviewed split, and a check that the activation stopped. If the trial already exported the bad profile to an ad network, that export is part of the incident, not a Data 360 detail.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Optimizing for match rate. Using case reason as a predictive feature for offers. Rebuilding the graph every night in a way that mints new ids and breaks suppression.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Data 360 integration patterns](https://architect.salesforce.com/docs/architect/fundamentals/guide/data360_integration_patterns_and_practices.html) and [Fairness](https://architect.salesforce.com/docs/architect/well-architected/guide/fairness) on purpose and consent. Confirm current resolution-rule capabilities before a build estimate.`,
      },
    ],
  },
  {
    id: "contract-files",
    order: 31,
    title: "Where the signed contract actually lives",
    tracks: ["solution", "technical"],
    pillars: ["resource-cost", "trust", "reliability"],
    skills: ["solution", "data"],
    minutes: 25,
    kind: "drill",
    brief: `Sales stores signed contracts as Salesforce Files on the opportunity, emails them around, and loses track of which version was signed. Legal wants a DMS they already license, with retention and a matter number. Sellers want to see the signed PDF without leaving the opportunity. Some contracts are huge scans. Storage is growing. A renewal must not start from an unsigned draft that looks like the file most recently uploaded.`,
    question: "What lives in Salesforce, what lives in the DMS, and how does a seller know which file is the signed one?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Document architecture. The interviewer wants a system of record for the signed artifact, a link in the workflow, and a distinction between draft chatter and the legal file.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `The DMS remains Legal's system of record because retention, matter, and disposition already live there. Salesforce remains where the deal is worked. Sellers are entitled to see the contract for their deal and not everyone else's. You can integrate at least a link and a status. Confirm current file, external storage, and connector options before you name a product feature as if it were eternal.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `The signed contract and its formal versions live in the DMS, under the matter and the retention rule Legal already operates. Salesforce stores the DMS id, the status (draft, out for signature, signed), the signed date, and a link that opens the document for a user who is allowed to see that opportunity. It does not store a second "final" binary that can drift.

Drafts and redlines can stay in the selling workflow if Legal accepts that they are not the record. They should be marked draft in a field, not merely by file name. The moment a version is sent for signature, that package is the DMS's. Signature status comes back as an event. The opportunity shows one signed version. Uploading a newer file in Salesforce does not dethrone it. That is the bug they have now, and it is a status model, not a storage model.

Large scans do not sit on the opportunity as a convenience copy. The link is enough. If a seller must work offline, that is an explicit download that is audited, not a permanent duplicate in Files.

Access: the integration that writes the link runs with a narrow credential. The link or the viewer must not be a world-readable URL. A seller sees the contract because they can see the opportunity, and the DMS enforces its own check or a short-lived access minted from that relationship. Do not put a static public link in a custom field.

Renewal starts from the signed DMS version, copied forward as the baseline by reference. It does not start from "latest file on the opportunity."

Search for "what did we sign" is a DMS search or a Salesforce search over the status and the matter id. It is not "sort files by modified date."`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Files only, because sellers live in Salesforce.** Legal's retention and the signed-version problem do not go away. You will fill storage with scans that are not a record.
- **DMS only, no status on the opportunity.** Sellers will keep email copies and you are back to folklore.
- **Bidirectional file sync of every version.** Two systems of record, and the newer draft will look official.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  seller[Seller on opportunity]
  status[Status and DMS id]
  dms[DMS signed record]
  sign[Signature event]
  seller --> status
  status --> dms
  sign --> status`,
        body: `Salesforce holds the pointer and the state. The DMS holds the signed bytes and the retention.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Resource and cost.** You stop paying Salesforce storage to be a worse DMS. You operate an integration and a link.
- **Trust.** Retention and access are Legal's strength. A static link would throw that away. Do not.
- **Reliability.** If the DMS is down, the seller sees status and the last known signed date, and cannot pretend a draft is signed. Degrade honestly.
- **Operational excellence.** One status field does more than a year of file-name conventions.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Existing opportunities have five files and no one knows which is signed. First move: a one-time classification for open deals, done by the deal owner, before the integration hides the old files. Do not auto-pick the newest binary.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `The signed contract lives in the DMS. Salesforce stores the matter, the status, and a link that respects the opportunity's access. A new upload does not become the signed version. Renewals start from the signed record. I will not keep a second official PDF on the opportunity because the related list is convenient.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What about quotes that are not yet contracts?** They can stay in the CPQ or quote tool. The boundary is the signature, or Legal's definition of "executed." Ask Legal. Do not invent the boundary as "PDF."

**Can an agent summarize the contract?** Only from the signed DMS text, for a user who can open it, with the summary labeled as a summary. It does not summarize whichever file was uploaded yesterday.

**External customers who must download?** A controlled experience that issues a time-bound copy and logs it. Not a public file URL in an email template.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `File name "FINAL_v7_signed_REAL.pdf". A batch job that copies every DMS file back into Salesforce Files nightly. Sharing the opportunity broadly so the file link works.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Resource and cost storage patterns, and Trust for access to the artifact. Confirm current Salesforce Files and external-document connector guidance before you promise an embedded preview.`,
      },
    ],
  },
  {
    id: "offline-field",
    order: 32,
    title: "Offline work orders in a dead zone",
    tracks: ["solution", "technical"],
    pillars: ["reliability", "fairness", "resource-cost"],
    skills: ["solution", "system"],
    minutes: 25,
    kind: "drill",
    brief: `Technicians service equipment in basements and rural sites with no signal for hours. They need the day's jobs, the asset history that matters, and a way to record parts and completion. When they reappear, the office must not create a second work order. A team has proposed a custom offline mobile app, another has proposed Experience Cloud, and Field Service mobile already exists in the licenses. Dispatch changes jobs during the day. A technician may have started the old job.`,
    question: "Which client do you pick, and how do you reconcile a job that changed while the device was dark?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Mobile architecture and conflict handling. The interviewer wants you to prefer the product that already syncs, and to be honest about conflicts instead of saying "offline sync" as if it were a checkbox.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Field Service is licensed and broadly fits work orders, assets, and parts. Confirm current offline capabilities rather than betting the interview on a feature you last saw two releases ago. Technicians are named users. The day's volume per person is tens of jobs, not tens of thousands. Experience Cloud is a poor offline client for this job.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Use Field Service mobile unless a fit check shows a hard gap, such as a regulated capture the product cannot store. A custom offline app is a second sync engine you will operate for years. Experience Cloud in a browser is not an offline system of work. Brand and a missing field are not the same objection. A missing field may be a small extension on the standard app. A missing sync engine is a company.

The device holds today's jobs and the asset summary required to do them, not the full history of every asset in the region. That is a fairness and a reliability choice: the app must open in a basement, and it must not require a 2 GB sync that fails every morning.

Completion, parts, and time are captured locally with a client-generated id. When the device reconnects, it upserts on that id. The server rejects a second completion of the same id. The technician can tap submit twice in a tunnel. You get one completion.

Dispatch changes: if the office cancels or reassigns a job the technician has already started offline, do not silently discard the work and do not silently overwrite the office. Raise a conflict the dispatcher sees: work was done on a job you cancelled, here is the evidence, you reconcile. If the technician has not started, the server version wins and the device drops the job on the next sync. Two rules, said in advance, beat a generic "last write wins."

Parts inventory that must be exact is reconciled on sync, not assumed from the offline cache. The technician records what they used. The inventory transaction posts once.

Identity is the technician's. A shared device login will mix completions and destroy the audit of who was in the basement. Do not accept it because the basement is awkward.

If the fit check fails and you truly build custom, you still copy these rules. You do not start custom because it is more interesting.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Experience Cloud as the mobile strategy.** Wrong tool for long offline work orders. Fine for a customer to book a slot, not for this.
- **Custom app first.** You inherit sync, conflict, and accessibility. Justify the gap first.
- **Last-write-wins on the work order.** The office and the basement will delete each other's truth.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  tech[Technician device]
  local[Local completion with client id]
  fs[Field Service]
  desk[Dispatcher]
  conflict[Conflict if started job was cancelled]
  tech --> local
  local -->|upsert once| fs
  desk --> fs
  fs --> conflict`,
        body: `The client id makes the retry safe. The conflict path is only for work already started.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Resource and cost.** Standard mobile is the smaller operating cost. A real product gap can still force custom. Make the gap prove itself.
- **Reliability.** You accept a conflict queue instead of a silent overwrite. Dispatchers do a little more work on the bad days.
- **Fairness.** A technician in a dead zone can finish the job. The app that only works on wifi was a desk fantasy. Accessibility of the standard client still has to be checked, not assumed.
- **Trust.** Named users and one completion id keep the record of who did the work.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The current Field Service offline set might not include a custom parts object the business added. First move: the fit check on the two basement tasks with a real device in airplane mode, this week, before anyone funds a custom shell.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I start with Field Service mobile and a small payload for the day. Completions carry a client id so reconnecting does not double the work. If dispatch cancels a job the technician already started, a person reconciles. I will not build a custom offline client or an Experience Cloud site because the brand team wants a different header, and I will not last-write-wins a work order.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if the license does not include the mobile app you assumed?** Then the fit check includes the entitlement. Confirm it. If it is not there, the economic choice between buying it and building a sync engine is usually still "buy," but you say you would price it rather than pretending.

**How much history is on the device?** The last visits and the safety notes required for that asset, not ten years of metering. The rest is available when they have signal.

**Can an agent close the job from the office while the device is dark?** Only through the same conflict rules. The agent is another writer. It does not get a secret overwrite.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A shared tablet login. Syncing the entire work-order table every morning. Marking the job complete in the UI before the local save succeeds. Building Experience Cloud offline with a cache plugin and calling it Field Service.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `Reliability for conflict and idempotency, Fairness for a worker who is not at a desk, resource and cost for not building a second client. Confirm current Field Service mobile offline scope before a statement of work.`,
      },
    ],
  },
];

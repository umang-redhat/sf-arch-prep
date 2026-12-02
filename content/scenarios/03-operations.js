export default [
  {
    id: "four-teams",
    order: 14,
    title: "Four teams, one org, one production",
    tracks: ["technical", "solution"],
    pillars: ["operational-excellence", "resource-cost"],
    skills: ["lifecycle", "system"],
    minutes: 25,
    kind: "drill",
    brief: `A bank's Salesforce platform has four teams: retail sales, contact center, a regulatory-reporting squad, and a shared "platform" team of five. Releases collide monthly. Change sets are edited in a shared sandbox. Hotfixes are applied in production and reconstructed in source control "when there is time." Scratch orgs were tried once and abandoned because the org is old and unpackaged. Leadership wants unlocked packages, CI, and a train that never blocks the regulatory squad.`,
    question: "What operating model do you put in place in the next two quarters, and what do you postpone?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Delivery architecture. The trap is mandating packages and scratch orgs as a slogan for an old org that cannot be sliced yet.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `One org stays. Regulatory fixes must be able to ship inside a week without waiting for a feature train. The org has substantial unpackaged metadata and shared objects such as Account and Case. You will confirm current packaging options rather than promise a package shape Salesforce has revised.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Make git the system of record this quarter, even before packages are clean. One trunk, short-lived branches, and a pipeline that deploys to a shared integration sandbox and then to staging. Production deploys only from the pipeline. A hotfix is a branch from the tag that is in production, deployed forward, and merged back the same day. "We will reconcile later" is how the next hotfix overwrites the regulatory fix.

Environments: each team gets a developer sandbox or, where a slice is clean enough, a scratch org. One integration sandbox is refreshed on a known cadence. One staging sandbox rehearses the production deploy, including permission and sharing changes. Full copies are reserved for data-shaped tests, masked, with an owner. Do not give every developer a full copy because it is convenient.

Postpone a big-bang conversion to unlocked packages. In quarter two, package the things with a real boundary: a regulatory-reporting app that mostly owns its own objects and permission sets, and maybe a shared base package for truly common metadata the platform team owns. Leave Account, Case, and the old automation unpackaged until someone can say which team owns which automation. Packaging a knot just gives you a knot with a version number.

The platform team owns the pipeline, the shared objects' change policy, and the release calendar. Feature teams own their metadata and their tests. A change to a shared object is a reviewed contract, not a drive-by field.

The regulatory squad gets a path that can deploy a narrow delta without the feature train: their package, once it exists, or until then a named path in the same pipeline that can promote a hotfix. They do not get a standing right to edit production.

CI runs Apex tests, a dependency check, and a static scan that at least catches the secrets and the "modify all data" permission set someone tried to add. It does not need to be perfect to be better than a change set edited by four teams on Thursday night.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Unlocked packages for the whole org next month.** You will spend the quarter breaking dependencies and ship nothing regulatory.
- **Four production orgs so teams stop colliding.** You now have four Account models and no customer. The collision is a delivery problem.
- **Stay on change sets but add a meeting.** The meeting was already losing.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  dev[Team sandboxes]
  git[Git trunk]
  int[Integration sandbox]
  stg[Staging]
  prod[Production]
  dev --> git
  git --> int
  int --> stg
  stg --> prod
  prod -->|hotfix same day| git`,
        body: `The hotfix arrow returns to git the same day. That arrow is the whole design if you remember nothing else.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Operational excellence.** Teams wait on a pipeline they do not fully control. They stop overwriting each other.
- **Resource and cost.** A platform team of five can run this. They cannot also refactor every legacy flow this quarter. Postponing whole-org packaging is the cost control.
- **Reliability.** Staging catches the class of release that currently fails in production. It costs a sandbox and a day.
- **Trust.** The pipeline is also the control that stops an unreviewed permission change. Treat a permission diff as a security review, not as noise.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Source control does not match production, so the first pipeline deploy reverts a hotfix nobody documented. First move: a read-only retrieval of production, a diff against git, and a freeze on untracked production edits while you reconcile. Do that before you automate deploy.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `Git and a pipeline this quarter, hotfix merged the same day, staging that includes permission changes. I will package the regulatory slice when its boundary is real. I will not convert the whole fifteen-year-old org to unlocked packages to satisfy a strategy slide.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**Who approves a shared-object change?** The platform team plus the teams who use the object, with a default of no if nobody shows up. Silence is not approval to add a required field on Account.

**What about environment-specific endpoints?** Custom metadata or named credentials per environment, not a branch per sandbox. Branches per environment are how hotfixes get lost.

**Can the regulatory squad keep a long-lived branch?** No. A long-lived branch is a second trunk. They get a fast path on the same trunk.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A "temporary" production edit. Scratch orgs mandated in a definition that does not even compile. One shared sandbox as the only development environment, which is the current design with extra steps.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Operational excellence patterns](https://architect.salesforce.com/docs/architect/well-architected/guide/operational-excellence-overview.html). Confirm current packaging guidance before you name the package type in a design authority paper.`,
      },
    ],
  },
  {
    id: "flow-sprawl",
    order: 15,
    title: "Four hundred flows and nobody owns the save",
    tracks: ["technical", "solution"],
    pillars: ["operational-excellence", "reliability", "resource-cost"],
    skills: ["solution", "lifecycle"],
    minutes: 25,
    kind: "drill",
    brief: `An org has a little over 400 active record-triggered flows and a generation of Apex triggers that still fire on Account, Case, and Opportunity. Administrators add flows weekly. Developers add trigger logic monthly. Order of execution surprises are the top source of defects. A save on Case sometimes sends two customer emails and sometimes none. There is no inventory. Leadership wants "all declarative" by year end, and the engineering manager wants a single trigger framework.`,
    question: "How do you govern the save path without a year-long freeze?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Automation architecture and governance. "All flow" and "one trigger to rule them all" are both incomplete answers.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `You can pause new automation for a few weeks on the three hot objects without pausing the business's entire change portfolio. Customer email is a side effect you can name. You will not rewrite 400 flows this quarter.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Inventory first, generated from the org, not from memory: object, triggering event, what it reads, what it writes, what it sends, owner, last change. The owner is a team, assigned by the platform group if the author has left. Anything with no owner and no clear purpose is a candidate to retire, not to rewrite.

For Account, Case, and Opportunity, declare one orchestration policy. Before-save field hygiene can be a single flow or a small set of flows with a documented order. After-save side effects are explicit, idempotent, and not allowed to call back into the same record in a way that re-fires the stack. Email and callouts are not in the synchronous save if a record change should only notify once. Move customer notification to a single path: one decision, one template, one log row, so "two emails or none" becomes a testable branch.

Apex stays where the work is bulk-sensitive, already correct, or impossible in flow without a pile of elements nobody can review. Do not translate a working bulk trigger into flow to satisfy a slogan, and do not bury a simple field default in Apex to satisfy a framework. The engineering manager can have a thin trigger framework where Apex remains. It does not become the front door for every new request.

Governance that teams will follow: a new record-triggered automation on a hot object requires an owner, a test, and a review against the inventory. The review asks "which existing automation already does this?" A platform-owned checklist of ten lines beats an architecture board that meets monthly and is routed around.

Retire in slices. Start with inactive versions, then duplicates on Case email, then the flows that error. Measure save time and email volume so the business sees why you are touching their automation.

Year-end "all declarative" is the wrong target. The target is one understandable save path per hot object, with an owner, and a declining count of surprises.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Freeze all change for a year and rewrite.** The business will route around you with spreadsheets and shadow orgs.
- **A single megaflow per object that every team edits.** You have moved the collisions into one file.
- **Turn off Apex on principle.** You will reintroduce governor problems the trigger was written to avoid.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  save[Record save]
  before[Before-save hygiene]
  after[One after-save decision]
  notify[Single notification path]
  async[Async side effects]
  save --> before
  before --> after
  after --> notify
  after --> async`,
        body: `Notification is a path with a log, not a side effect hidden in three flows and a trigger.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Operational excellence.** Teams wait a few days for review on hot objects. They stop debugging order-of-execution folklore.
- **Reliability.** One notification path removes the double email. Some edge-case emails get redesigned in the open.
- **Resource and cost.** Leaving correct Apex in place is cheaper than a decorative migration.
- **Trust.** Customer email is a trust issue when it doubles or leaks the wrong template. Treat it as one, not only as a defect count.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The inventory will be wrong if it ignores process builders, workflow rules still lurking, and packages. First move: generate the full automation list for Case, including managed-package names you cannot change, and circle the ones that send email.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I am not banning flow or Apex. I am assigning an owner and one notification path on the objects that hurt customers. New automation on those objects has to say which existing one it replaces. We retire duplicates before we rewrite the quiet three hundred.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if two flows must run?** Then they are ordered, named, and tested together, and they do not both send email. "Must" is not "two teams did not talk."

**How do you test this?** A save fixture that asserts field outcomes and the number of emails queued. If you cannot assert the email count, you do not control the path.

**Who is the owner when the flow is from an old SI?** The internal team that benefits from it. Vendors do not own production behavior after the contract ends.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A trigger framework that calls flows that call Apex that updates the record again. Disabling automation in production to get a load through, then forgetting to turn it back on. Counting "number of flows" as the success metric while emails still double.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Operational excellence](https://architect.salesforce.com/docs/architect/well-architected/guide/operational-excellence-overview.html) and the resource-and-cost maintainability patterns. Order of execution is platform behavior you re-read before you promise a sequence.`,
      },
    ],
  },
  {
    id: "sharing-release-outage",
    order: 16,
    title: "Monday's sharing change locked the contact center out",
    tracks: ["technical"],
    pillars: ["operational-excellence", "trust", "reliability"],
    skills: ["security", "lifecycle", "communication"],
    minutes: 25,
    kind: "drill",
    brief: `A release on Sunday night changed Case organization-wide default from Public Read Only to Private and added sharing rules that were tested by an administrator. At 08:00 Monday, 600 contact-center agents can see almost no cases. The sharing recalculation is still running. The release also shipped a useful case-classification flow the business wants to keep. The incident manager asks you whether to roll the whole deployment back.`,
    question: "What do you do in the first hour, and what test must exist before the next sharing change?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Incident containment that does not confuse a metadata rollback with a sharing recalculation, plus the release-test gap that let an admin be the only persona.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `You can still deploy metadata. You cannot instantly finish a large sharing recalculation by redeploying. Agents need a way to work today, even if it is a narrow supervised path. The classification flow is independent metadata.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Do not roll back the entire deployment if the flow is healthy and the outage is access. Separate the changes. First hour: confirm the OWD and the rules that actually deployed, identify a break-glass path that is audited, and communicate a factual status to the contact center. Break-glass might be a temporary permission set granting read on cases for the agent group, time-boxed, assigned by the incident lead, removed when recalculation and the corrected rules are verified. View All for the whole company is not the break-glass. A logged, temporary, role-scoped access is.

If the rules are wrong, not merely unfinished, deploy the corrected rules or revert the OWD only if you understand that reverting OWD is another recalculation. Pick the path that restores the known-good access with the fewest new calculations. Ask a platform specialist to look at the recalculation rather than queuing a second org-wide change because the room is loud.

Keep the classification flow. Rolling it back because it rode the same pipeline is how you teach teams to hide changes inside unrelated deploys. After the incident, split the pipeline's risk: sharing and permission changes are their own change set with their own approval, even if the tool is one pipeline.

The test that was missing: a persona test. An agent user, a supervisor, a partner if any, and a user who must not see the case, run in a full or partial sandbox with enough cases that "my list is empty" would have been obvious. An administrator seeing everything is not that test. Add it as a release gate for any change touching OWD, roles, or sharing rules. Also add a "sharing change in progress" operational signal so Monday morning is not how you discover a six-hour recalculation.

Post-incident review is blameless and specific. Who believed admin testing was sufficient, and which gate would have blocked promotion? The output is the persona test and the separation of high-risk security changes, not a paragraph about carelessness.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **Full rollback immediately.** May not restore access quickly and will kill the good flow. It also may queue more recalculation.
- **Give all agents Modify All Data until Friday.** Ends the incident channel and starts a worse one.
- **Wait with no communication because the job might finish.** Six hundred people are already stopped. Status is part of the response.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  detect[Agents cannot see cases]
  separate[Separate flow from sharing]
  bridge[Time boxed audited access]
  fix[Correct rule or wait out recalc]
  gate[Persona test becomes a release gate]
  detect --> separate
  separate --> bridge
  bridge --> fix
  fix --> gate`,
        body: `The bridge is temporary and logged. The gate is the part that makes this a design and not only an apology.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Trust.** Temporary wider access is a risk you accept, name, and expire. Leaving agents blind is also a customer-harm risk.
- **Reliability.** You do not pile a second org-wide default change onto a recalculation that has not finished.
- **Operational excellence.** The persona test slows sharing releases. That is the point.
- **Fairness.** Customers waiting on the contact center are the people harmed. The incident narrative should start with them.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `The temporary permission set will still be assigned next month. First move: put an expiry in the incident log and a calendar owner whose only job the next morning is to remove it and prove a real agent can see the right cases.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I would not roll back the whole release. I would separate the flow from the sharing change, give the contact center a narrow logged bridge, and stop stacking recalculations. The lasting fix is a persona test that includes an agent who owns nothing, because an administrator was never the user.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What if recalculation is stuck?** Use the vendor's operational guidance and a support case with the job id. Do not invent a database fix. Your design opinion is to avoid starting a conflicting second change.

**Should this have been a feature flag?** Sharing OWD is a poor feature flag. It is global. The lesson is to ship it alone, in a window, with a pre-check of row counts and a persona test, not to hide it behind a flag that does not actually gate OWD.

**What do you tell the business?** Cases are still there. Agents are being given a supervised path. We are not deleting the classification work. Next sharing change has a different test.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `A war-room edit to Public Read/Write that becomes the new design. Blaming "Salesforce sharing" without saying the test user was an admin. Turning off the audit of who assigned the break-glass permission.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Operational excellence](https://architect.salesforce.com/docs/architect/well-architected/guide/operational-excellence-overview.html) incident management, and [Trust](https://architect.salesforce.com/docs/architect/well-architected/guide/trust-overview.html) because the change was a security control even though the symptom was an outage.`,
      },
    ],
  },
  {
    id: "test-strategy-landscape",
    order: 17,
    title: "What you actually test across CRM, middleware, and ERP",
    tracks: ["technical", "solution"],
    pillars: ["operational-excellence", "reliability"],
    skills: ["lifecycle", "integration"],
    minutes: 25,
    kind: "drill",
    brief: `A program integrates Salesforce, a middleware estate, and an ERP. The test plan is a 90-page user-acceptance script written by the business, plus Apex tests that mock nothing and call no services. Production defects are almost all contract mismatches: a required ERP field Salesforce does not send, a timeout the middleware retries into a duplicate, and a permission change that blocked the integration user. The program director says they "do not have time for more testing" and also that the next cutover cannot slip.`,
    question: "Which three tests would you add, and which vanity tests would you stop defending?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `A test strategy as architecture. The interviewer wants risk-based tests on the seams, not a speech about pyramid diagrams.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Cutover date stays unless a test proves the design will duplicate orders or block dispatch. You can get a non-production ERP endpoint for a narrow contract. Business UAT stays, shorter, on the journeys that make money.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Add three tests and put them on the release gate.

**Contract test.** For each interface, a versioned example of the payload both sides agree, including the required fields and the external id. Run it whenever Salesforce or the ERP mapping changes. This catches the missing field before UAT theatre.

**Failure test.** Timeout, one retry, and a replay of the same business key. Assert one order on the ERP side. This is the duplicate-order defect, and it is cheaper than the cutover incident.

**Access test.** Deploy the permission and sharing changes to the staging sandbox and run the integration user and a business user who must not see the payload. The last production defect was a permission change. Test the thing that actually broke.

Keep a thin business test of the order-to-cash and the case-to-ERP journeys in staging with masked data. Stop defending a 90-page script that re-clicks happy paths while the contract is unversioned. Stop counting Apex test coverage as evidence the integration works. Coverage does not send the ERP field.

Environments: developer tests use stubs. A scheduled pipeline hits the non-production ERP with the contract suite. Staging is where permissions, data volume samples, and the business journey meet. Production smoke after cutover is the contract suite plus one real supervised order, not a new design.

The program director gets time back because the 90 pages shrink. You spend that time on the three gates. If the failure test shows duplicates and the ERP cannot change before cutover, you slip or you disable automatic retry. Say that trade plainly. "No time for testing" plus "cannot slip" means they are choosing the duplicate order. Make them choose it in writing if they refuse the test.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **A full performance test of the ERP before you can even exchange a valid payload.** Useful later. Not the defect in front of you.
- **More UAT people.** More people clicking an untested contract produce a longer punch list, not a safer cutover.
- **Only production smoke.** That is how you test in production, which they are already doing involuntarily.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  stub[Stub in dev]
  contract[Contract suite]
  fail[Replay and timeout test]
  access[Integration user on staging]
  uat[Thin business journey]
  stub --> contract
  contract --> fail
  fail --> access
  access --> uat`,
        body: `The gate is the first three boxes. UAT sits on top of a contract that already holds.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Operational excellence.** Feature teams wait on a contract change. They stop discovering it from a customer.
- **Reliability.** The replay test is the reliability requirement made executable.
- **Resource and cost.** You drop pages of low-value script. You spend a tester and an ERP non-prod slot.
- **Trust.** The access test is the quiet one that keeps the integration user honest.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `There is no non-production ERP, so people will say the contract test is impossible. First move: capture one real payload shape, anonymize it, and make the middleware and Salesforce agree on that fixture even before the ERP sandbox exists. A fixture both sides can cite is already better than the 90-page script.`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `I would test the seam, the retry, and the integration user's permissions. I would shrink the click-script. If we will not run the replay test, we are choosing to discover duplicate orders in production, and I want that choice visible.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What about agent or flow changes that do not touch the ERP?** They still run their own tests. They do not all go through the ERP contract suite. Risk-based means not every change pays the heaviest test.

**Who owns the contract fixture?** The team that changes the mapping, reviewed by the other side. A fixture nobody updates is a comfort object.

**How do you test the cutover delta load?** A counted rehearsal into a masked staging copy: row counts, checksums, and one traced business key from legacy to Salesforce to ERP. Not a sample of ten pretty accounts only.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Asserting HTTP 200 and not the business key. Disabling retries in the test so it passes. Using production data in the contract fixture because it was easy to capture.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Operational excellence](https://architect.salesforce.com/docs/architect/well-architected/guide/operational-excellence-overview.html) testing and release practices. The integration crib's dead-letter and idempotency rules are what the failure test encodes.`,
      },
    ],
  },
  {
    id: "agent-production",
    order: 18,
    title: "Taking a service agent from demo to production",
    tracks: ["solution", "technical"],
    pillars: ["operational-excellence", "trust", "fairness"],
    skills: ["lifecycle", "solution", "communication"],
    minutes: 25,
    kind: "drill",
    brief: `A service agent demo delighted the leadership team. It answers policy questions from knowledge articles and can draft a case update. A pilot of 50 agents is proposed for next month, then "all channels." There is no evaluation set, no owner for bad answers, no monitoring, and the knowledge base has articles that contradict each other. The chief risk officer asks what "ready" means. The sponsor asks why you are slowing a demo that already works.`,
    question: "What is the production bar, and what part of the demo do you refuse to widen?",
    sections: [
      {
        id: "testing",
        title: "What this tests",
        body: `Agent lifecycle as operational excellence. The sponsor's pressure is part of the question. You need a bar you can say in front of both people.`,
      },
      {
        id: "assumptions",
        title: "Assumptions to state",
        body: `Drafting a case note that a human sends is a different risk from posting to the customer or changing money. Knowledge articles have owners. You can pick 50 human agents without putting the bot on the public website. Confirm current Agentforce release and eval tooling rather than naming a checkbox you have not seen this quarter.`,
      },
      {
        id: "architecture",
        title: "Recommended architecture",
        body: `Ready means all of the following, and the demo is not the evidence.

The job is bounded: policy answers grounded in a named set of articles, and a draft case update the human sends. No payments, no customer-visible send, no "while we are here" actions. Public web is out of the pilot.

Knowledge has an owner and a contradiction pass on the articles in scope. If two articles disagree, the agent is not the place that picks a winner. Fix or exclude them.

An evaluation set exists: questions with expected sources, questions the agent must refuse, and a case-draft check that a human still has to press send. Run it on every prompt or action change. A score you cannot reproduce is a demo.

Identity: the copilot runs as the service agent, so it sees what that agent sees and no more. It is not a system-mode search across all cases.

Monitoring from day one: handoff and override rate, refusal rate, the articles retrieved, and a way for the 50 agents to flag a bad answer that creates a review task. A kill switch disables the agent and leaves the console unchanged. Roll out to the 50, then to a percentage of the contact center, and only then discuss other channels. Each step has a decision, not a date that auto-widens.

The risk officer gets an audit trail of what was retrieved and what was drafted, retained as operational data with an owner. The sponsor gets a faster pilot because you cut scope instead of adding a committee. You are not slowing the demo. You are refusing to call the demo a release.`,
      },
      {
        id: "rejected",
        title: "Options rejected",
        body: `- **All channels next month because the pilot might go well.** Channels have different identities. A public website agent is not an employee copilot.
- **Waiting for a perfect knowledge program.** You need the in-scope articles clean, not the entire fifteen-year library.
- **No kill switch because it "sends a negative message."** A switch is how you run a pilot. Hiding it is how a bad prompt stays up over a weekend.`,
      },
      {
        id: "diagram",
        title: "Diagram",
        mermaid: `flowchart LR
  scope[Bounded knowledge and draft only]
  eval[Eval on every change]
  pilot[Fifty agents as the user]
  watch[Override rate and kill switch]
  next[Decide the next percentage]
  scope --> eval
  eval --> pilot
  pilot --> watch
  watch --> next`,
        body: `The arrow to the next percentage is a decision. It is not a calendar default.`,
      },
      {
        id: "tradeoffs",
        title: "Trade-offs by pillar",
        body: `- **Operational excellence.** Evals and a flag button add work the demo did not have. They are the release.
- **Trust.** Running as the user prevents a clever draft from leaking another customer's case into the prompt.
- **Fairness.** The customer still receives a message a person sent. You do not disclose a draft the customer never saw as if the customer talked to an agent. If you later put the agent in front of the customer, disclosure becomes mandatory. Say that you are not there yet.
- **Resource and cost.** A narrow pilot spends less leadership time than an all-channel rollback.`,
      },
      {
        id: "risks",
        title: "Risks and first move",
        body: `Contradictory articles will make the eval flaky and someone will lower the bar. First move: pick the fifty articles in scope and have their owners resolve contradictions before you tune prompts to "make the demo pass."`,
      },
      {
        id: "say",
        title: "How to say it",
        body: `The demo shows a possibility. Production needs a bounded job, clean source articles, an eval, the employee's own permissions, a kill switch, and a human still sending the customer message. I will widen it when the override rate says we should, not when the calendar says next month.`,
      },
      {
        id: "followups",
        title: "Follow-ups",
        body: `**What metric kills the pilot?** A harmful answer that reaches a customer, or an override rate that says the draft is waste. Agree the number with the sponsor before you start, while everyone is still calm.

**Who is on call?** A named service owner and a named platform owner. An agent without an on-call is a poster.

**Can we skip evals if a person reviews every draft?** A human sender reduces customer harm. It does not tell you whether the draft is systematically wrong. Keep a small eval anyway. Fifty agents' anecdotes are not a test set.`,
      },
      {
        id: "antipatterns",
        title: "Anti-patterns",
        body: `Tuning the prompt until the demo questions pass and never adding a question the agent should refuse. Using a shared admin login for the pilot so "it can see knowledge." Auto-sending the draft because the pilot felt slow.`,
      },
      {
        id: "sources",
        title: "Sources",
        body: `[Operational excellence agentic patterns](https://architect.salesforce.com/docs/architect/well-architected/guide/operational-excellence-overview.html) and [Trust for the Agentic Enterprise](https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise-trust.html).`,
      },
    ],
  },
];

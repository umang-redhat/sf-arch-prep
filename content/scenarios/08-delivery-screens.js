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
    id: "cpq-rca-cutover",
    order: 43,
    title: "Cut CPQ over without a second price engine",
    tracks: ["solution", "technical"],
    pillars: ["operational-excellence", "resource-cost", "reliability"],
    skills: ["solution", "data", "lifecycle"],
    products: ["revenue", "gtm"],
    brief: `Kestrel Equipment has sold configured machines for nine years on Salesforce CPQ. There are about forty price rules, six quote calculator plugins written in JavaScript, and a handful of Apex triggers that "fix" the quote after calculate. Four hundred quotes are in flight. Assets renew next quarter. Leadership heard that CPQ is finished and wants every rule rebuilt in Revenue Cloud before the fiscal year, under the name Agentforce Revenue Management. Finance will not accept a week where a renewed contract and the invoice disagree.`,
    question: "What moves, what stays on CPQ until it dies, and how do you prove the new price matches the old contract?",
    testing: `Whether you can run a cutover. The interviewer wants one pricing spine, a home for in-flight quotes, and a reconciliation. A feature map of CPQ objects is the wrong answer.`,
    assumptions: `You will confirm they own Revenue Cloud Advanced, billing, or only a quoting conversation. Agentforce Revenue Management on a req means Advanced plus Billing until the contract says otherwise. CPQ is end of sale, not end of life, as of Salesforce's July 2026 statement. You will not quote a license price. The ERP remains the ledger.`,
    architecture: `Score the quotes that hurt before you move a rule: ramps, a usage commit, a services milestone, a partner margin, a cancellation. A price rule that still describes a real commercial outcome becomes a pricing procedure. A rule that patched a missing field, and a plugin that only existed because calculate ran in the wrong order, dies. You do not port six JavaScript plugins into Apex so the new product feels familiar. Flow does not become a third multiplier beside the procedure.

In-flight quotes finish on the engine that priced them. New business and the next renewal start on Revenue Cloud. The catalog, the contract, and the asset move with a key both sides can join. Renewal date, price, and term are the reconciliation, on a sample finance picks, before anyone calls the cutover done. Mismatches have a named owner. They are not a dashboard nobody reads.

The offer a seller already sent stays the offer. List price may move. A signed contract does not. Billing, if they have the module, invoices from the contract. If an external biller already works, this release does not replace it.

First release: one product family, procedures for the rules you kept, renewals only, a reconciliation report. Second: new logos. The forty-rule museum stays on CPQ until each rule has a decision.`,
    rejected: `- **A one-to-one object map.** You rebuild the old engine and call it a migration.
- **Rewriting every plugin as Apex.** The defect moves, and nobody can explain the price.
- **Forcing four hundred open quotes onto the new calculator.** Sellers reprice a negotiation the customer already holds.
- **Turning billing on because the slide said Agentforce Revenue Management.** Billing is a module. Confirm it.`,
    mermaid: `flowchart LR
  score[Score the hard quotes] --> keep{Still a real rule?}
  keep -->|yes| procedure[Pricing procedure]
  keep -->|workaround| drop[Retire it]
  old[CPQ quotes in flight] --> finish[Finish on CPQ]
  asset[Contract and asset] --> reconcile[Renewal price and term match]
  procedure --> reconcile
  reconcile --> invoice[Billing or the existing biller]`,
    diagram: `Rules earn a procedure or they die. Open quotes finish where they started. The asset has to match before the invoice moves.`,
    tradeoffs: `- **Operational excellence.** A long overlap is messier than a weekend cut and it is how finance keeps a renewal.
- **Resource and cost.** You pay to run two engines for one motion. You refuse to pay to recreate a workaround.
- **Reliability.** The reconciliation is the release gate. A successful data load is not.
- **Trust.** A contract the customer signed is not edited to fit the new catalog.`,
    risks: `Someone will "just sync" open quotes overnight. First move: freeze a redraw behind an explicit seller action, and show leadership the count of quotes you refused to touch.`,
    say: `CPQ stays until the quotes it priced are done. I keep a price rule only when the business still needs the outcome, and that outcome becomes a pricing procedure. I will not add Flow as a third calculator. The cutover is proven when renewal price, term, and date match on a sample finance signs. Agentforce Revenue Management means I confirm Advanced and Billing separately.`,
    followups: `What is a pricing procedure versus a quote calculator plugin? The procedure is the Revenue Cloud spine. The plugin is JavaScript on the CPQ calculator. Apex that multiplies after either of them is a second engine.

What do you show finance? A join on contract id, with price, term, and next renewal, and a queue of breaks. Not a row count.

What if a plugin encodes a discount only one seller understands? That is a commercial decision, written down, or it does not migrate. Code is not the place it survives.`,
    antipatterns: `A mapping spreadsheet with a row per CPQ object and no retired rules. A big-bang weekend. A new opportunity created so the prices can be "fixed."`,
    sources: `Use the Revenue Cloud section and the recognition crib. Salesforce's July 2026 CPQ statement is the end-of-sale fact. Confirm the current pricing-procedure model in the product you are about to name. Do not quote a price.`,
  }),
  drill({
    id: "rca-sap",
    order: 44,
    title: "Revenue Cloud beside SAP",
    tracks: ["solution", "technical"],
    pillars: ["trust", "reliability", "resource-cost"],
    skills: ["solution", "integration", "data"],
    products: ["revenue", "gtm"],
    brief: `Fielding Press sells subscriptions and professional books in five countries. A team in Pune runs the Salesforce platform for the European business. SAP posts the ledger. The commercial team wants product, price, subscription, and contract in Revenue Cloud Advanced, and they want the invoice total typed back onto the opportunity so the region can "see revenue." Last quarter a retried order message created two SAP postings. A controller asked the architect to configure IFRS 15 in Flow so the business would stop waiting on finance.`,
    question: "What does Revenue Cloud own, what does SAP own, and what do you refuse to configure?",
    testing: `A running revenue platform next to a finance system. The interviewer wants charge types, an idempotent handoff, and the recognition boundary.`,
    assumptions: `Revenue Cloud Advanced is the commercial system. Billing is in the estate only if the contract says so. SAP is the ledger. You will not design the accounting policy. You will not quote a price.`,
    architecture: `The catalog and the price live in Revenue Cloud. A quote becomes a contract and a subscription the renewal can start from. Charge types stay split: subscription, a one-time book, a service, a credit. Billing, or SAP if billing is not the module they own, issues the invoice from those types. SAP posts it. Salesforce stores the contract identifiers and the invoice status. It does not store the official total as an opportunity amount.

The message to SAP is idempotent on the order or invoice id. A retry returns the first posting. A failure sits in a queue a person owns. It does not create a second contract.

Recognition stays in finance. You make the performance they care about visible: term, the thing sold, and the credit that points at the original invoice. You do not implement IFRS 15, ASC 606, or Ind AS 115 in a flow. If finance cannot tell a subscription from a service, that is the defect you fix.

Countries share the catalog. A local tax fact is an input to the invoice, not a forked product model. The first release is one country and one subscription, round-tripped to a SAP posting, with the retry tested.`,
    rejected: `- **Opportunity amount as revenue.** The board then forecasts a booking and calls it the ledger.
- **A flow that recognizes revenue.** You have become the accountant, without the policy.
- **A second product catalog per country.** Tax does not require a fork of the commercial model.
- **Replacing SAP in this program.** The pain is the handoff, not the ledger.`,
    mermaid: `flowchart LR
  quote[Quote and contract] --> types[Split charge types]
  types --> bill[Invoice]
  bill --> sap[SAP posting]
  sap -->|status| quote
  retry[Retry] --> bill
  finance[Finance policy] --> sap`,
    diagram: `Salesforce sells and classifies the charge. SAP posts it. Finance owns the policy. A retry hits the same invoice.`,
    tradeoffs: `- **Trust.** You will not show a seller a number finance will not sign.
- **Reliability.** Idempotency is slower to explain than a real-time total and it is the control that failed last quarter.
- **Resource and cost.** One catalog, with a tax input, is less exciting than a local org per country.
- **Operational excellence.** The first country is the template. The other four wait until the posting is boring.`,
    risks: `A regional lead will export invoices into a sheet and sum them with pipeline. First move: publish the definition of bookings versus posted revenue on the only page leadership opens.`,
    say: `Revenue Cloud owns the product, the price, and the contract. The invoice is a billing document. SAP owns the posting. I will split subscription, goods, and services so finance can apply their policy. I will not code that policy, and I will not let a retry create a second posting.`,
    followups: `Where does Billing sit? If the module is bought, it rates and invoices, and SAP still posts. If it is not bought, do not imply it.

What is the idempotency key? The commercial document id, stored before the posting, unique on the SAP side.

Who owns a mismatch? A named queue, with the contract id and the SAP document, not a seller editing the opportunity.`,
    antipatterns: `A custom revenue schedule in Salesforce. A nightly file with no key. Five country catalogs that drift by Friday.`,
    sources: `Use the Revenue Cloud section, the GTM crib, and the recognition crib. Confirm the billing module on the contract. Accounting policy is finance's, under whichever of IFRS 15, ASC 606, or Ind AS 115 they actually apply.`,
  }),
  drill({
    id: "fsc-book",
    order: 45,
    title: "A household is not a custom object",
    tracks: ["solution", "technical"],
    pillars: ["trust", "operational-excellence", "fairness"],
    skills: ["data", "security", "solution"],
    products: ["sales", "service"],
    brief: `A retail bank wants Salesforce for relationship managers. The core banking system owns balances. The first workshop produced a custom object called "Our Account," a custom junction called "Family," and a plan to copy yesterday's balance into Salesforce every night so the homepage is fast. Complaints are cases. Reviews are a checklist someone wants in OmniStudio because a partner used it on the last bank. The banker must not see another household. A person can be a borrower on one account and a beneficial owner on a company.`,
    question: "What do you keep from Financial Services Cloud, what stays in core banking, and what is the case for?",
    testing: `Whether you can use an industry model without cloning it, and whether you can say who must not see the person.`,
    assumptions: `Financial Services Cloud is in the estate. Core banking remains the system of record for the balance. You will confirm current FSC object names rather than inventing fields. OmniStudio is available. It is not automatically the UI.`,
    architecture: `A human customer is a Person Account. A company stays a business account. The household or group is the industry object, not a custom Family. Account-Contact Relationship holds the roles: borrower, owner, advisor. One person, many roles, no duplicate contact per role.

Financial Account is the product they hold. The balance a customer will be quoted is read from core banking at the moment it is needed, or shown as "as of" with a time. It is not a nightly copy someone then edits. Holdings follow the same rule.

A complaint or a request is a case, with an entitlement if they have a service promise. The financial account is not the case. An Action Plan is the checklist for a review. OmniStudio earns the screen only if the guided industry console is already the way this bank works. A new OmniScript whose purpose is the checklist is a second platform. Flow and the Action Plan are enough.

Sharing starts private. A banker sees the household they serve. A test user from another branch must fail to open it. Person Accounts make that test mandatory, because the human and the customer are the same record.

First release: one segment, household, financial account as a pointer, case for complaints, no balance warehouse, no custom Family.`,
    rejected: `- **Custom Our Account and Family.** You will miss the next industry release and you will not match a person who has two roles.
- **Nightly balances you can edit.** Two books, and the wrong one will be on the slide.
- **OmniStudio by default.** The last bank's UI is not a requirement.
- **A case per product.** Service becomes a catalog.`,
    mermaid: `flowchart LR
  person[Person Account] --> house[Household]
  person --> role[Account contact role]
  role --> company[Business account]
  house --> fin[Financial account]
  core[Core banking] -->|balance as of| fin
  person --> case[Case]
  fin --> plan[Action plan]`,
    diagram: `The person, the household, and the product they hold are industry objects. The balance stays in core banking. The case is the complaint.`,
    tradeoffs: `- **Trust.** A private household is less convenient than a branch-wide view and it is the design.
- **Operational excellence.** You accept FSC's shape so the next release is yours.
- **Resource and cost.** You do not staff a custom data model and an OmniStudio practice for a checklist.
- **Fairness.** A person with two roles is still one person. Splitting them hides the relationship the banker is paid to see.`,
    risks: `Someone will export balances into the custom object "just for the pilot." First move: revoke that field and put the core-banking read on the page with a timestamp.`,
    say: `Person Account for the human, household for the group, financial account for the product, core banking for the balance. Roles sit on the account-contact relationship. A case is a complaint, not a product. I will use OmniStudio only when the guided console is already the product, and I will test that another branch cannot open the household.`,
    followups: `What if they do not own Financial Services Cloud? Then you do not fake it with custom objects. You say which relationships core CRM can hold and which system remains the book.

Where does Data 360 fit? A resolved party, if marketing must recognize the same human. It does not become the balance.

What do you test? A banker in household A, a banker in household B, and a user who should see the company and not the person's other products.`,
    antipatterns: `A custom object per product line. Guest or "all bankers" sharing so the homepage loads. A balance field with no as-of time.`,
    sources: `Use the industry crib. Confirm current Financial Services Cloud objects in the product documentation before you name a field. Core banking stays the book of record.`,
  }),
  drill({
    id: "release-train",
    order: 46,
    title: "One pipeline, two teams",
    tracks: ["technical", "solution"],
    pillars: ["operational-excellence", "reliability"],
    skills: ["lifecycle", "system", "communication"],
    products: ["sales", "service"],
    brief: `Brightline Retail has one Salesforce org. The sales team and the service team release on different days. Both deploy with change sets. A consultant has proposed Copado, Gearset, and an Azure DevOps pipeline with Salesforce DX, and wants all three so "every preference is covered." Last month a permission set reached production without the sharing change that made it safe. There is no package boundary. Hotfixes are edited in production and forgotten.`,
    question: "What do you choose, what do you refuse to run in parallel, and what must the rehearsal include?",
    testing: `A release decision. The interviewer wants one tool, a branch story, and a test that includes access, not a tour of DevOps brands.`,
    assumptions: `One org. Two teams with a real need to release apart. The company already runs Azure DevOps for other systems. You will not quote a tool price. Sandbox counts are looked up, not promised.`,
    architecture: `Git is the source of truth. Production edits stop, except a hotfix that merges back the same day.

The split is an unlocked package per team only where the metadata graph allows it. Shared objects, the permission model, and the account stay in a shared package both teams version. If you cannot name the boundary, you stay in one repo and sequence the releases. A package created to look architectural will fail at install time.

Branching is trunk-based if they can integrate daily. If the business truly has a release train, Git Flow with a short-lived release branch. Feature branches that last a quarter are rejected.

One pipeline. Because the company already runs Azure DevOps, Salesforce DX joins that runner, unless a diff-and-deploy product removes more risk than a new runner adds. You pick Gearset or Copado when the team's actual pain is org comparison and environment management they will not build. You do not install the other two "for later."

The rehearsal deploys the permission set and the sharing change together, then a user who must fail tries the record. A green Apex test is not that rehearsal.

MuleSoft is out of this decision. Nothing in the brief is a multi-system transformation.`,
    rejected: `- **Copado, Gearset, and Azure DevOps together.** Three sources of truth for one deploy.
- **Change sets as the steady state.** They are how the permission set traveled alone.
- **Unlocked packages for everything on day one.** You will split what cannot be split.
- **A pipeline diagram with no user test.** The last outage was access, not compile.`,
    mermaid: `flowchart LR
  work[Team change] --> git[Git]
  git --> share{Shared model?}
  share -->|yes| core[Shared package]
  share -->|no| team[Team package]
  core --> pipe[One pipeline]
  team --> pipe
  pipe --> stage[Rehearsal as the real user]
  stage --> prod[Production]
  prod --> fix[Hotfix merges back]`,
    diagram: `Work enters git. Shared security stays shared. One pipeline rehearses as the user who must fail, then production. A hotfix returns to git.`,
    tradeoffs: `- **Operational excellence.** One tool disappoints someone and makes the deploy explainable.
- **Reliability.** A sequenced release is slower than two teams clicking deploy and it avoids a half-shipped permission.
- **Resource and cost.** You do not buy three platforms to postpone a boundary decision.
- **Trust.** The test user who must not see the record is part of the release, not a later audit.`,
    risks: `Production edits will continue "just this once." First move: remove the permission to change metadata in production, and publish the hotfix path before the next incident.`,
    say: `Git is the source. I pick one pipeline and join the company standard unless a Salesforce deploy tool clearly removes the risk they had. Packages follow a boundary I can name. The rehearsal includes the sharing change and a user who must fail. I will not run three DevOps products so nobody has to choose.`,
    followups: `When is Copado the answer? When environment management inside the Salesforce estate is the pain and the company does not already have a runner you should join.

When is Gearset the answer? When the team lives in org diffs and you want that governed, without standing up a second engineering platform.

What about MuleSoft? When several systems share a transformation and a trace. It is not a deploy tool.`,
    antipatterns: `A change set plus a pipeline plus a manual production fix. A package per object. A sandbox strategy you invented counts for.`,
    sources: `Use the release crib and the environments crib. Confirm current packaging and sandbox options. Do not quote a price.`,
  }),
  drill({
    id: "agent-orchestration",
    order: 47,
    title: "Memory, a second agent, and an external tool",
    tracks: ["technical", "solution"],
    pillars: ["trust", "reliability", "resource-cost"],
    skills: ["security", "integration", "solution"],
    products: ["agentforce", "ai"],
    brief: `A service team wants one agent that remembers every customer forever, calls an external pricing tool over Model Context Protocol, and delegates to a billing agent when the customer asks for a credit. The design they brought says the agent should keep its own memory so it does not have to "hit CRM every time," and the billing agent should run as an administrator so it can see invoices the service user cannot. A sentence in the instructions says the agent must ask a human before issuing a credit.`,
    question: "What is memory, what is a handoff, and what stops the credit?",
    testing: `Whether you keep a tool and a second agent inside the running user's ceiling, and whether you put the money checkpoint in a flow.`,
    assumptions: `You will confirm the current product word for a bounded job, topic or subagent, and whether a managed MCP connection exists. You will not invent an object for memory. Masking is off for agents on the current agentic trust guidance.`,
    architecture: `The service agent runs as the service user, or as a dedicated user whose permissions are that ceiling. It reads the case, the entitlement, and the contact the user can already open.

A preference or a promise is written to a record those users may write. The transcript of the turn can stay with the conversation. A private memory that holds the account is rejected. The next turn loads the record. It does not load a shadow copy.

The pricing tool is an integration. It gets a least-privilege credential, a timeout, and a narrow question. Its answer does not grant a discount. If the platform offers a managed connection, you use it so the secret and the audit stay in the org. You still name the owner.

The billing agent is a handoff with a payload: case id, amount requested, and the invoice id the service user is allowed to know. It runs with a billing permission set that can draft a credit and cannot post it. Posting is a flow checkpoint a person completes. The instruction to "ask a human" is deleted as a control. The action that posts is not assigned to either agent.

If the path is always the same, a flow does the credit request and the agent only collects the reason. The agent earns the job because the customer spoke. It does not earn the ledger.`,
    rejected: `- **Private long-term memory.** A second CRM the user cannot see.
- **An admin running user on the billing agent.** A privilege upgrade disguised as a handoff.
- **An instruction as the approval.** The model can talk past it.
- **The pricing tool as a source of permission.** A number is not an authorization.`,
    mermaid: `flowchart LR
  customer[Customer] --> service[Service agent]
  service --> crm[Records the user may see]
  service --> tool[Pricing tool]
  service --> hand[Billing agent]
  hand --> draft[Draft credit]
  draft --> flow[Human checkpoint]
  flow --> post[Posted credit]`,
    diagram: `The service agent reads what its user can read and may call a tool. The billing agent drafts. A person posts.`,
    tradeoffs: `- **Trust.** You give up a magical memory and you keep a record you can audit.
- **Reliability.** A checkpoint adds a wait. A credit without one is a duplicate waiting to happen.
- **Resource and cost.** Two narrow agents cost more to eval than one blob and they fail in smaller ways.
- **Operational excellence.** The flow is the control you already know how to test.`,
    risks: `The pilot will run as an admin so the demo can see invoices. First move: the demo user is a real service profile, and the invoice they cannot open is in the script.`,
    say: `Memory that matters is a record the running user can write. A second agent is a handoff with the same ceiling, not an admin. The pricing tool is an integration with its own credential. The credit posts only after a flow a person completes. I will not leave that gate in the instructions.`,
    followups: `When do you refuse the agent entirely? When the path has no language in it and a flow already does the job.

What is MCP here? A tool boundary. Confirm the managed connection. Do not treat the protocol as a trust decision.

What do you eval? A refusal, a handoff, a double submit, and a user who must not see the invoice.`,
    antipatterns: `One agent with every action because the steering committee wanted a single name. A memory object in a managed package nobody can report on. A tool token in the prompt.`,
    sources: `Use the orchestration crib and the agent guardrails crib. The agentic trust page is the source for masking and for the running user. Confirm current MCP support before you name a connector.`,
  }),
  drill({
    id: "context-grounding",
    order: 48,
    title: "Retrieve a passage, not the account",
    tracks: ["technical", "solution"],
    pillars: ["trust", "resource-cost", "fairness"],
    skills: ["data", "security", "solution"],
    products: ["ai", "agentforce"],
    brief: `An insurer wants an agent that answers brokers from policy wordings, a Data 360 profile, and the last hundred cases. A vendor demo stuffed the account, every contact, and a full PDF into the prompt. Two wordings contradict each other, one expired last year, and the profile includes a health note the broker is not allowed to see. Leadership wants the answer to feel complete. Nobody has said how many passages the agent may read, or what happens when the sources disagree.`,
    question: "What do you retrieve, what do you filter, and what do you do when the sources disagree?",
    testing: `Context engineering at architect altitude: chunk, filter, depth, and a grounding check. Not a model name.`,
    assumptions: `Data 360 is the retrieval store. CRM holds the case and the policy record the broker may open. Masking is off for the agent path. You will not quote a credit rate. You will confirm current retriever and index names rather than inventing a schema.`,
    architecture: `The policy wording is unstructured content with an owner, a product, a region, and an effective date. Retrieval filters on those before it ranks text. An expired wording is not in the set. You decide a depth: a few passages, not the PDF and not the last hundred cases. Cases enter only when the question is about this broker's customer and the running user can open them.

The Data 360 profile contributes the attributes the broker is allowed to use. The health note is not retrieved, even if it would make the answer better. Identity resolution does not merge two brokers because they share a firm domain.

The answer must cite the passage. If the passages disagree, the agent says so and hands off. It does not pick the friendlier one. A grounding check in the eval set includes a question whose answer is not in the library, a question whose document expired, and a user who must not see the health note. A fluent answer is a failure if the source is wrong.

The account page is not pasted in to "be safe." The operational facts the broker may see are fields, not a dump.`,
    rejected: `- **The full PDF plus the account in the prompt.** Cost, leak, and no way to know what it used.
- **A vector index with no effective date.** Last year's exclusion comes back.
- **Letting the model reconcile a contradiction.** That is a policy decision.
- **Relying on masking.** On this path it is off.`,
    mermaid: `flowchart LR
  ask[Broker question] --> filter[Product region date]
  filter --> index[Current passages]
  crm[Fields the user may see] --> agent[Agent]
  index --> agent
  agent --> cite{Cites an allowed source?}
  cite -->|yes| answer[Answer]
  cite -->|no or conflict| human[Handoff]`,
    diagram: `Filters run before ranking. The agent sees a few current passages and the fields the user may see. No citation, or a conflict, and a person takes it.`,
    tradeoffs: `- **Trust.** A shorter context will sometimes say "I don't know." That is the design.
- **Resource and cost.** Depth is a budget. A hundred cases are not a quality setting.
- **Fairness.** An attribute the broker must not use stays out, even when it would change the offer.
- **Operational excellence.** Expired content has an owner and a date, or the index rots.`,
    risks: `The demo team will turn the filter off to win a workshop. First move: the eval set contains the expired wording and the forbidden note, and a fail blocks the pilot.`,
    say: `I filter on product, region, and effective date, then I retrieve a few passages. I do not paste the account. If the sources disagree or the citation is missing, a person answers. The profile attribute the broker cannot see never enters the prompt. Masking will not save me on an agent.`,
    followups: `What is a data lake object versus a model object here? The lake holds the raw file. The model holds the shape you retrieve. Confirm the current names.

How do you know the answer is grounded? The eval asks for the source id, and a human samples the ones the metric called good.

What if Data 360 is not bought? Then the library is a governed store you can filter. You do not invent a second one in a custom object full of PDF text.`,
    antipatterns: `Chunk size as the only design discussion. A data library of old proposals next to the current wording. An eval that is five happy questions.`,
    sources: `Use the Data 360 build crib and the AI section. The agentic trust page is the source for masking being off for agents. Confirm current retriever capabilities before you name a feature.`,
  }),
  drill({
    id: "coe-slice",
    order: 49,
    title: "A template, an estimate, and one slice",
    tracks: ["solution"],
    pillars: ["operational-excellence", "resource-cost"],
    skills: ["solution", "communication", "lifecycle"],
    products: ["sales", "service"],
    brief: `Northgrain Foods wants a Salesforce center of excellence. Four regions have asked for their own opportunity stages, their own case fields, and their own integration to the local ERP. The program manager needs an estimate this week for "Sales Cloud and Service Cloud, global." A systems integrator has offered a reference architecture that is a poster of every cloud. No one has seen the volume, the identity provider, or a sample of the ERP file. The architect is expected to influence the regions rather than give each of them a copy.`,
    question: "What is the template, what is the estimate allowed to say, and what is release one?",
    testing: `A center-of-excellence answer: one process, assumptions on the estimate, and a slice. Not a catalog.`,
    assumptions: `One org unless a residency rule appears, and none has. Sales Cloud and Service Cloud are the scope someone hopes for. ERPs differ by region. You will not invent a day count to sound precise.`,
    architecture: `The reference is a decision, not a poster. Account is the customer, matched once. Opportunity is a forecastable commercial event with one stage model. Case is a request or a complaint with a shared entitlement shape. Regions get an extension field or a record type when a local fact is real. They do not get a cloned sales process.

Release one is one region, one ERP, new logo through to an order message that is idempotent, and a case that routes. The other regions are drawn on the roadmap as the same slice after this one is boring. A local tax or a residency rule can force a branch later. Preference cannot.

The estimate states assumptions: one org, one ERP in release one, identity via the company provider, no data migration beyond open accounts, volume unknown so the large-data work is a spike and not a fake number. What is out: the agent, the other three ERPs, a commerce site. The number, if you give one, is a range tied to those sentences. If they cannot accept a range, you do not invent certainty.

You influence the regions by showing the cost of a fork: four sharing reviews, four integrations, a forecast nobody can add up. Harvest anything the first region truly needed back into the template before region two starts.

The audit you offer is small: source in git, one stage model, a user who must not see another region's price.`,
    rejected: `- **A clone per region.** The center of excellence is then a spectator.
- **A poster of every cloud.** Nothing on it can be implemented.
- **A single number with no assumptions.** That is a bid, and it will be wrong in a way you cannot explain.
- **Waiting to design until every region has been workshopped.** You will collect four answers and build all of them.`,
    mermaid: `flowchart LR
  tmpl[One sales and one service process] --> r1[Region one slice]
  r1 --> learn[Harvest or reject]
  learn --> tmpl
  learn --> r2[Next region]
  assumptions[Named assumptions] --> estimate[A range]
  unknown[Unknown volume] --> spike[A spike, not a fake number]`,
    diagram: `One template. The first region proves a slice. Exceptions return to the template or they die. The estimate is a range with the unknowns written down.`,
    tradeoffs: `- **Operational excellence.** You disappoint three regions now so the second year is a copy.
- **Resource and cost.** A spike for volume is cheaper than an architecture you pretend is sized.
- **Trust.** One sharing model you can test beats four local exceptions you cannot.
- **Fairness.** A region with a real legal constraint still gets a branch. A region with a preference does not.`,
    risks: `The loudest region will get a fork in a side agreement. First move: the template owner signs every extension, and an unsigned field does not get built.`,
    say: `One account, one stage model, one case shape. Release one is a single region round-tripped to its ERP. The estimate says what I assumed and what I have not seen, including volume. I will not clone the org per country to buy peace, and I will not put a precise number on a file I have not opened.`,
    followups: `What belongs in the reference architecture? System of record, sharing floor, the integration pattern, and the list of things this company will not build.

How do you handle a residency rule if one appears? Then the org strategy crib applies. It is not a record type.

What do you harvest? A field the second region would also need. A report that flatters one manager stays local or dies.`,
    antipatterns: `Eighty pages and no decision. An estimate copied from the last program. A roadmap that is the license list with years written on it.`,
    sources: `Use the center-of-excellence crib and the org-strategy crib. Confirm identity and residency with the customer. Do not invent a duration.`,
  }),
  drill({
    id: "ai-delivery",
    order: 50,
    title: "The assistant drafts. The review still bites.",
    tracks: ["technical", "solution"],
    pillars: ["trust", "operational-excellence", "resource-cost"],
    skills: ["lifecycle", "security", "communication"],
    products: ["ai", "agentforce"],
    brief: `A delivery team wants the technical architect to design a high-volume order object and an Agentforce assistant in one sprint. The plan is to ask Claude for the sharing model, have Cursor generate the Apex and the REST client, and treat a successful prototype as the production design. Leadership wants an ROI number for the agent. The prototype ran as an admin, on fifty rows, in an org that also holds a copy of production. A seller with a narrow role has not clicked anything. GitHub Copilot is already writing tests that only cover the happy path.`,
    question: "What may the tools accelerate, what must you still decide, and what is the prototype allowed to claim?",
    testing: `AI-first delivery without handing the design to the assistant. The interviewer wants a review bar, an eval, and a prototype that cannot become production by accident.`,
    assumptions: `Cursor, Claude, and Copilot are allowed in the delivery toolchain. They are not the architect. The agent will run as a real user. You will not invent an ROI percentage. The org with the production copy is a risk you will name.`,
    architecture: `The assistant may draft a class, a test, a sequence diagram, and a first mapping of a published API. You still decide the grain of the order, who owns the row, the sharing floor, and whether the callout is synchronous. Generated Apex joins the same review as anyone else's: bulkified, with sharing, no secret, a test for the user who must not see the order, and no second price calculation.

The prototype moves to a throwaway org with fake data. The page lists what it did not test: volume, the real identity provider, the narrow seller, a downstream timeout. It is deleted or clearly marked. It does not get a production alias.

The agent gets an eval set before anyone talks about ROI: grounded or not, refused when it should, the right tool, a double submit, the narrow user. Business value is a before-and-after on a metric the customer already has, such as handle time or rework, with the sample size stated. A model's confidence is not that metric.

Large-data risk is still yours. Ask the assistant to list skew and you will get a plausible paragraph. You decide parent, owner, and the query. Fifty rows proved nothing.`,
    rejected: `- **The model designs sharing.** It has not met the user who must fail.
- **Happy-path tests from the assistant, accepted unread.** They encode the demo.
- **The sandbox that holds production rows as a prototype.** That is a data exposure with a slide attached.
- **An ROI slide with a percentage you invented.** Leadership will repeat it.`,
    mermaid: `flowchart LR
  tool[Assistant draft] --> review[Same review bar]
  review --> decision[You decide grain sharing callout]
  proto[Throwaway org fake data] --> claim[What was not tested]
  eval[Eval set] --> value[A customer metric with a sample]
  decision --> release[Release]`,
    diagram: `Drafts enter a review you would give a person. The prototype says what it skipped. Value comes from an eval and a metric, not from the speed of the draft.`,
    tradeoffs: `- **Operational excellence.** You slow the sprint where the assistant was supposed to remove thinking.
- **Trust.** Fake data is less impressive and it is the only honest prototype.
- **Resource and cost.** An eval set is work. Shipping the demo is how you pay for it in production.
- **Reliability.** A generated client with no timeout and no idempotency key is a duplicate order.`,
    risks: `The prototype org will be linked from the production change set. First move: separate the orgs and write the non-claims on the first slide, before the demo.`,
    say: `The tools draft. I still own the grain, the sharing, and the callout. Generated code sits in the same review, including a test for the user who must not see the row. The prototype uses fake data and lists what it did not prove. ROI is a customer metric with a sample, after an eval of grounding, refusal, and the side effect. I will not let fifty admin clicks become the design.`,
    followups: `What do you allow the assistant to do unsupervised? Documentation of a decision you already made. Not the decision.

How do you eval the agent? A set that includes a refusal, a forbidden record, a double submit, and a downed dependency. You sample what the metric calls a pass.

What if the customer requires the assistant? Then it is in the toolchain, with the review. The requirement does not move the bar.`,
    antipatterns: `A prompt that says "design a secure sharing model" and a paste into the design document. Production data in a prototype. A utilization target treated as an architecture constraint.`,
    sources: `Use the review crib, the AI section, and the large-data crib. Agent evals follow the agentic trust guidance. Do not invent a return-on-investment figure.`,
  }),
];

export default [
  {
    id: "gtm",
    name: "GTM and SaaS",
    summary: "The commercial motion: who owns the account, the subscription, the invoice, and the usage signal. Clouds come after those nouns.",
    owns: [
      "The map of systems of record for a product company: relationship, commercial intent, contracted subscription, rated usage, invoice, and cash.",
      "Which motion is product-led, sales-assisted, partner-sold, or a mix, and where a human is allowed to take the account.",
      "One revenue definition the board will see, and the operational numbers that are explicitly not that definition.",
      "The first release of a GTM program, which is never 'stand up Sales Cloud.'",
    ],
    refuses: [
      "An opportunity for every trial, every login, or every usage spike.",
      "Two writers on price, on the booked number, or on net revenue retention.",
      "A forecast that mixes new logo, expansion, and renewal in one stage model and calls it one pipeline.",
      "Letting a website price change and an open enterprise quote update as if they were the same event.",
    ],
    decisions: [
      {
        title: "One account for the company, many motions onto it",
        body: "Self-serve and an AE will both find the same legal customer. The account is the company, matched before a second account is created. A trial is a lifecycle state or a product tenant, not a second account and not an opportunity. A human owns the account only when there is a commercial conversation worth a forecast. Until then, product-qualified signals stay signals.",
      },
      {
        title: "Separate the nouns before you name a cloud",
        body: "Account and the buying relationship can live in Salesforce. The contracted subscription lives where amendments and renewals are legally true, often the revenue platform's asset, not a cloned opportunity. Usage lives where the product emits it. The invoice lives in billing, and usually posts to the ERP. Salesforce may hold a pointer and a status. It does not become a second ledger because a seller wants the number on a page.",
      },
      {
        title: "One booking rule",
        body: "Partner-sourced, AE-assisted, and product-led deals need a source and a credit rule written down. Two opportunities for one contract is how the board is shown twice the revenue. The commercial record that finance will accept is the one that becomes the contract. The others are influence, not a second booking.",
      },
      {
        title: "Renewal, expansion, and new logo are different work",
        body: "They can share an account and must not share a stage bar. Renewal starts from the contracted asset. Expansion starts from a change to that contract. New logo starts from demand. Customer success owns health and risk. Sales owns the commercial event. The metric for net revenue retention has one home. A dashboard that sums both teams' opportunities is not a metric. It is a double count.",
      },
      {
        title: "Price change is not one button",
        body: "The website, the in-product paywall, and an open enterprise quote do not move together unless you designed them to. List price has a master. A quote holds the price the customer was offered, with a time. A signed contract holds the price you must bill. Tonight's marketing change does not rewrite last quarter's contract or an approval already in flight.",
      },
    ],
    traps: [
      "Calling the CRM opportunity amount 'revenue' when billing has already invoiced something else.",
      "A product-qualified score that creates a callable lead with no consent and no owner.",
      "Standing up four product-line sales processes before you can renew one subscription cleanly.",
      "A first release whose success slide is licenses assigned rather than one order that round-trips.",
    ],
    say: "I will not pick Sales Cloud, Revenue Cloud, or a billing vendor until I have named the writer for the account, the subscription, usage, and the invoice. Product-led demand stays a signal until a human should own it. New logo, expansion, and renewal do not share a forecast. The number the board sees is the number finance can defend, and Salesforce holds a pointer to it rather than a second copy that drifts.",
    links: [
      { href: "https://architect.salesforce.com/", label: "Architecture Center" },
      { href: "https://www.salesforce.com/sales/revenue-lifecycle-management/revenue-cloud/", label: "Revenue Cloud overview" },
    ],
    seeAlso: ["sales", "revenue", "service"],
  },
  {
    id: "sales",
    name: "Sales Cloud",
    summary: "The selling conversation: who owns the account, what is forecastable, and how far a seller may push the commercial record before revenue systems take over.",
    owns: [
      "Account, contact, and lead as the people and companies a seller is allowed to work.",
      "Opportunity as a forecastable commercial event, with a stage model that matches one motion.",
      "Activities and the next step a human owes, not a warehouse of product clicks.",
      "The handoff into quoting. Sales Cloud is where the seller decides to pursue. It is not the price master and not the invoice.",
    ],
    refuses: [
      "A custom object per product line that copies Opportunity.",
      "A stage model that encodes one region's taste, or a forecast category per country.",
      "Lead conversion that overwrites an existing account owner.",
      "Letting the seller type the amount after approval and call that the booking.",
    ],
    decisions: [
      {
        title: "Opportunity means a commercial event",
        body: "A trial, a webinar registration, and a usage spike are not opportunities. An opportunity exists when there is a buyer, a motion you forecast, and an outcome you will win or lose. Product lines do not each get a sales process unless the stages and the exit criteria truly differ. Record types multiply every report, every integration, and every agent action. Prefer one process, a product attribute, and a page that can differ.",
      },
      {
        title: "Ownership is not access",
        body: "The account owner is the person accountable for the relationship. Territory, overlay specialists, and customer success need access without becoming a second owner. A twelve-level role hierarchy is a sharing machine, not a management compliment. Flatten it. Use teams for the overlay. Do not convert a lead in a way that steals the account from the AE who already holds the contract.",
      },
      {
        title: "Amount comes from the quote",
        body: "Once quoting exists, the opportunity amount is a consequence of the approved quote, not a field the seller edits to make the forecast pretty. Below-floor discount is an approval workflow on the quote. A checkbox or a stage name is not an approval. If you are still on opportunity products only, say so, and do not pretend a few line items are a configurator for attribute-based bundles.",
      },
      {
        title: "Product-qualified demand has a gate",
        body: "A score can rank who sales looks at. It cannot create a callable lead by itself. You need a lawful basis to contact, a match to an existing account, and a owner rule that does not dump every trial on an AE. Sales Cloud stores the worklist. The product and the consent store remain the source of the signal and the permission.",
      },
      {
        title: "Activities are the work, not the telemetry",
        body: "Email capture that creates a contact per address will fill the org and duplicate the buying group. Keep activities that represent a human touch you will coach. Send product usage to the store that can aggregate it, and put a summary on the account if a seller will actually look at it. A task per click is how you buy a large-data problem and still cannot see adoption.",
      },
    ],
    traps: [
      "Four sales processes because four VPs could not share a stage name.",
      "Forecast categories used as a second stage model.",
      "A plugin that auto-creates contacts and an integration user that owns them.",
      "Building CPQ behavior out of opportunity products, then being unable to amend a contract.",
    ],
    say: "Sales Cloud owns the conversation and the forecastable event. It does not own list price, the contract, or the invoice. I will keep one opportunity shape unless a motion truly exits differently, I will not let conversion steal an owner, and the amount the forecast uses will come from the approved quote once quoting is real.",
    links: [
      { href: "https://architect.salesforce.com/docs/architect/well-architected/guide/patterns-and-anti-patterns.html", label: "Well-Architected patterns" },
    ],
    seeAlso: ["gtm", "revenue", "experience"],
  },
  {
    id: "service",
    name: "Service Cloud",
    summary: "A case is a unit of work with an owner and an outcome. Entitlement comes from the subscription. The product log does not.",
    owns: [
      "The customer issue: one case for one problem, regardless of how many channels shouted.",
      "Entitlement as a consequence of the subscription, including who is owed a response and who is not.",
      "Knowledge the agent and the customer are allowed to be told.",
      "The handoff to engineering as a linked defect, not a second copy of the case that drifts.",
    ],
    refuses: [
      "A case per failed login, per telemetry ping, or per channel on the same outage.",
      "Severity as a picklist the customer sets, disconnected from the contract.",
      "Internal comments on the same field the portal shows.",
      "A follow-the-sun reassignment every eight hours that destroys ownership.",
    ],
    decisions: [
      {
        title: "Entitlement before queue",
        body: "Response time is a function of the subscription and the contract, not of who typed P1. A lapsed tenant and an enterprise contract are different work even when the symptom looks the same. The entitlement record, tied to the asset or subscription, drives priority and the clock. The customer's mood can raise a flag. It does not rewrite the contract.",
      },
      {
        title: "One case for one issue",
        body: "Chat, email, and in-app messages during an outage attach to the issue. They do not each become a case. The customer sees one status. Agents see the conversations. A parent incident can group many customers. Each customer still has their own case if you owe them an individual communication. You do not owe them a duplicate.",
      },
      {
        title: "Case is not the bug, and not the product log",
        body: "Engineering work has its own record, linked, with its own lifecycle. Closing the bug is not the same as telling the customer. Telemetry stays in the product store. The case may hold a correlation id and a short summary a human will read. It does not hold every event. Support granting a feature flag is an integration with an approval, not a comment that someone might type into production.",
      },
      {
        title: "Collaboration has one pattern",
        body: "Pick swarming, a queue, or an account team for the motion. Running all three means nobody owns the next response. Follow-the-sun changes who is on point without changing the owner every shift. The owner stays accountable. Presence changes. Reassigning the record eight hours at a time is how milestones reset and context dies.",
      },
      {
        title: "Portal fields are a different surface",
        body: "The customer sees status, the question they asked, and the reply you meant to send. Internal diagnosis, margin, and other customers' impact stay on fields the site user cannot read. Field-level security is the control. A 'public' checkbox that everyone forgets is not. Knowledge that contradicts the entitlement policy is not something an agent, human or not, is allowed to quote.",
      },
    ],
    traps: [
      "Omnichannel as a slogan that creates three cases and a dashboard of noise.",
      "Severity queues with no entitlement, so the loudest tenant jumps the line.",
      "Storing the product timeline on the case because the warehouse was 'phase two.'",
      "A service agent user, or an agent, that can edit the subscription without a commercial approval.",
    ],
    say: "Service Cloud owns the issue and the promise we made in the contract. One issue is one case. Entitlement sets the clock. Engineering gets a linked defect, not a cloned case. The portal shows the reply, not the war room. I will not file the product's event stream as activities to make a demo look busy.",
    links: [
      { href: "https://architect.salesforce.com/docs/architect/well-architected/guide/reliability-overview.html", label: "Reliability overview" },
    ],
    seeAlso: ["gtm", "experience", "agentforce"],
  },
  {
    id: "revenue",
    name: "Revenue Cloud",
    summary: "Quote-to-cash for more than a seller with a price book. As of Salesforce's July 2026 statement, CPQ is end of sale, not end of life. New investment sits in Revenue Cloud.",
    owns: [
      "The commercial configuration: catalog, price, quote, contract, order, and the asset you will renew.",
      "Amendments and renewals that start from what was contracted, not from a cloned opportunity.",
      "The handoff to billing and to the ERP. Billing may be Revenue Cloud Billing, or a system you already run. It is a module with a job, not a tab on the quote.",
      "Discount policy as a workflow the quote cannot skip.",
    ],
    refuses: [
      "Salesforce as a second invoice ledger because finance wants the number 'in CRM.'",
      "A rip-and-replace of CPQ because a slide said Advanced, before the hard quotes are scored.",
      "Deleting a contract to fix a start date after an invoice exists.",
      "A seller amending the signed commercial record without a new version.",
    ],
    decisions: [
      {
        title: "CPQ and Revenue Cloud are not aliases",
        body: "Salesforce CPQ is a managed package, quote-centric, and as of July 2026 it is end of sale for new customers, not end of life for customers who already own it. Revenue Cloud Advanced is the native, API-first successor direction: catalog, pricing, quoting, contracts, orders, and assets, composable rather than one monolith. Revenue Cloud Billing is the companion for rating, invoicing, and cash, and it is not automatically included because you bought quoting. Confirm what this company actually owns before you design as if the names were interchangeable. Do not quote a price from memory.",
      },
      {
        title: "Three prices, three times",
        body: "List price has one master. The quote stores the offer, with the moment it was priced. The contract stores what you must bill. Usage rating consumes the contract and the usage, and the invoice is the financial document. A nightly product file does not rewrite an open approval. A website price change does not rewrite a signed ramp. If two price books both claim to be master, you do not have a discount problem. You have two companies.",
      },
      {
        title: "Renew and amend from the asset",
        body: "The renewal starts from the contracted subscription, not from last year's opportunity cloned forward. A mid-term add-on amends that contract and reprices the delta. Proration is a billing concern you either configure or you explicitly leave in the billing system. The opportunity is the forecast of the commercial event. It is not the legal asset. Professional services milestones can sit on the same quote and must not become a subscription that renews itself.",
      },
      {
        title: "Acceptance is not booking",
        body: "A customer can accept a quote that tax, credit, or inventory then rejects. The quote needs a state for that, and the order message needs an idempotency key so a retry does not book twice. Salesforce does not show the order as confirmed because the PDF was sent. Late usage does not get 'fixed' by a new opportunity. It gets a billing correction against the contract you already have.",
      },
      {
        title: "Fit test before a migration story",
        body: "Score the quotes that hurt: ramps, usage commits, overage, multi-currency, a services SOW, a partner margin, a cancellation. If the answer is 'we will customize that,' you are about to rebuild the old engine inside the new license. Existing CPQ can be contained while you prove one motion on Revenue Cloud. A big-bang object mapping is not a strategy. Write the exit: how quotes and assets leave if the product is wrong.",
      },
      {
        title: "One pricing spine",
        body: "A pricing procedure is the supported spine in Revenue Cloud. A quote calculator plugin is JavaScript on Salesforce CPQ. A Flow or an Apex trigger that also multiplies price is a third engine. Port a price rule only when the business still needs that outcome. A workaround for a missing field does not become a procedure. Quote the offer you made. Do not let tonight's list change rewrite it.",
      },
      {
        title: "Cut over with a reconciliation, not a map",
        body: "In-flight quotes stay on the engine that priced them until they expire or are deliberately redrawn. Catalog, contract, and asset move with a key you can join. After cutover, a sample of contracts must match price, term, and renewal date on both sides, and the mismatches have an owner. Agentforce Revenue Management is the name some reqs use for Revenue Cloud Advanced plus Billing. Confirm which of those modules the company actually owns before you treat the name as one product.",
      },
      {
        title: "The ERP still posts the money",
        body: "Revenue Cloud can own the commercial contract, the price, and, when the billing module is in the estate, the invoice. SAP or another finance system still posts the ledger and owns recognition. You design the charge types so subscription, usage, and services stay distinguishable. You do not design the accounting policy. A credit references the invoice it corrects.",
      },
    ],
    traps: [
      "Treating Revenue Cloud Billing and the quoting product as one SKU you already bought.",
      "Opportunity products as a shadow configurator for attribute-based offers.",
      "Custom price rules in both the package and the ERP, both 'temporary.'",
      "An agent that can apply 'the usual discount' without the approval workflow.",
    ],
    say: "I confirm whether this org is on Salesforce CPQ, Revenue Cloud Advanced, billing, or some mix. CPQ being end of sale is not permission to rip it out. List price, the offer, and the contract are three times. Renewals start from the asset. The invoice stays in billing. I will score the hard quotes before I agree to a migration, and I will not let a seller or an agent edit the signed number in place.",
    links: [
      { href: "https://www.salesforce.com/sales/cpq/end-of-life/", label: "CPQ end of sale, not end of life" },
      { href: "https://www.salesforce.com/sales/revenue-lifecycle-management/revenue-cloud/", label: "Revenue Cloud overview" },
      { href: "https://www.salesforce.com/news/stories/new-revenue-cloud-architecture/", label: "Revenue Cloud architecture note" },
    ],
    seeAlso: ["gtm", "sales", "ai"],
  },
  {
    id: "experience",
    name: "Experience Cloud",
    summary: "A site is a security model with pages on it. Partners, customers, and anonymous visitors are not one user.",
    owns: [
      "Authenticated experiences whose job is to show and act on CRM records the person is allowed to see.",
      "External identity: who provisions a partner or a customer user, and who removes them the day the contract ends.",
      "A separate posture for guest and public pages. Anonymous traffic is not a logged-in sharing model with the password removed.",
      "The fields a site user can read. The page layout is not the security model.",
    ],
    refuses: [
      "One site for the marketing campaign, the partner deal desk, and the customer invoice, because it was easier to buy one template.",
      "A shared partner login.",
      "Guest access to accounts, prices, or cases so the catalog can 'just work.'",
      "Experience Cloud as the offline client for a technician, or as the system of record for a document that already has a DMS.",
    ],
    decisions: [
      {
        title: "Split audiences before you split pages",
        body: "A reseller, a customer admin, and a guest buyer have different floors. External org-wide defaults, sharing sets or sharing groups where the license uses them, and partner roles under the account are different tools. Implicit parent access is where a partner role quietly sees the account's opportunities, contacts, and another reseller's margin. Draw the 'must never see' list before you add a sharing rule to fix the last demo.",
      },
      {
        title: "Deal registration is their records, not the company's pipeline",
        body: "A reseller sees the registrations and subscriptions they sold. They do not see another reseller's pipeline or your internal discount. Your AE may see the registration as a lead into your process. The booking rule from the GTM section still applies: the partner deal becomes one contract, not two opportunities that both forecast.",
      },
      {
        title: "Invoices and files stay where they are mastered",
        body: "If billing holds the invoice PDF, the site shows status and a link or a fetched render the user is allowed to open. Copying every PDF into Experience files creates a second, stale legal document. The same rule as the contract crib: one signed byte store, a pointer in the experience.",
      },
      {
        title: "Provision and kill access as part of the contract",
        body: "An AE typing a contact and checking 'create login' is not a joiner-mover-leaver process. Partner users come from the partner account, with a named admin on their side or a controlled invite. When the contract ends, the user ends. A leftover partner user is a sharing incident that will not show up in a sales dashboard.",
      },
      {
        title: "Public scale is a different system",
        body: "Experience Cloud is the right place when the signed-in user must act on CRM data under CRM sharing. A campaign site at anonymous volume, a content brand, or a product UI with its own scale belongs on a channel that calls Salesforce, not inside the org's guest user. Customizing an Experience template until it is a bespoke site gives you a custom site and a slower release. Pick that regret on purpose.",
      },
    ],
    traps: [
      "Partner roles plus implicit sharing, discovered when a customer sees another customer's case.",
      "One digital experience license story for a 3-user customer and a 2,000-user customer. Confirm the real entitlement with procurement. Do not invent a SKU.",
      "An agent on the site running as an internal admin so it can 'see knowledge and cases.'",
      "Guest user CRUD left over from a template.",
    ],
    say: "I split guest, customer, and partner before I talk about pages. External users get a private floor and an explicit allow. Partner roles do not inherit the account's commercial secrets. Files stay in the system that already owns them. Access dies with the contract. If the audience is anonymous scale, this is the wrong product.",
    links: [
      { href: "https://architect.salesforce.com/docs/architect/well-architected/guide/trust-overview.html", label: "Trust overview" },
    ],
    seeAlso: ["sales", "service", "agentforce"],
  },
  {
    id: "agentforce",
    name: "Agentforce",
    summary: "An agent is a user with a job, a small set of actions, and a ceiling. It is not a chatbot taped to the CRM.",
    owns: [
      "A bounded job: sales assist, service resolve, or partner answer. One agent does not do all three.",
      "Topics or subagents as routing boundaries. Confirm the current product word. Overlapping descriptions are a defect.",
      "Actions that the running user is allowed to perform, and that are actually assigned. Unassigned actions are out of reach.",
      "The fallback a seller or a customer still has when the agent is off.",
    ],
    refuses: [
      "An instruction that says 'never discount' while the action can write the discount field.",
      "A running user that is an administrator, a human's shared login, or a seller whose report access is already too wide.",
      "Trust Layer masking as the control for an agent. On the current agentic trust guidance, masking is disabled for agents.",
      "One agent for sales, service, and the portal because a steering committee wanted a single name.",
    ],
    decisions: [
      {
        title: "The running user is the security boundary",
        body: "The agent queries and updates what that user can query and update. An employee assistant should run as that employee. A customer on a site should run as a dedicated agent user whose permissions are the ceiling, not as an internal admin and not as a random seller. If the agent can open a record the person cannot open in the UI, that is a leak, not a clever answer. Never use a system administrator to 'make the demo work.'",
      },
      {
        title: "Topics route. Actions do. Instructions do not enforce.",
        body: "A topic or subagent is a job with a description used for routing, a handful of actions, and instructions for behavior inside that bound. Two agents both described as 'help with the subscription' will flip a coin. Actions that overlap will too. Instructions are not a control. If the action is not assigned, the agent cannot invoke it. That assignment is a permission boundary. A sentence that says 'ask a human' is not.",
      },
      {
        title: "Commercial actions stop at the workflow",
        body: "Drafting a quote is a reasonable action. Applying 'the usual discount,' sending the quote, or amending a signed asset is not, unless a workflow checkpoint the agent cannot skip has approved it. Retries need an idempotency key so a timeout does not create two opportunities or two orders. Ground on the current price book or contract, not on a year-old PDF in a data library that contradicts it.",
      },
      {
        title: "Handoffs are designed",
        body: "A service conversation that turns into 'buy more seats' does not stay inside the service agent because the model is confident. Name which agent owns the commercial event, what context moves, and what the customer hears during the pass. The seller still has the normal Sales Cloud path when the agent is switched off for a price load. The switch is operational, not a deploy you hope you can schedule.",
      },
      {
        title: "Evals are not a demo to admins",
        body: "The test population includes the users who will actually run it, the records they must not see, a refusal, a double-submit, and a downstream system that is down. Readiness is the same gate as any other production change: scope, identity, eval, kill switch, and a human path. Model choice, the Trust Layer's limits, and eval design live in the AI section. This section is the actor.",
      },
      {
        title: "Memory that matters is a record",
        body: "The conversation can hold what was just said. A promise, a consent, a preference, or a price the customer accepted is a CRM or Data 360 record the running user is allowed to write. A private memory the agent can read and the person cannot see in the UI is a second system of record and a sharing bypass. Do not store the account there to make the next turn faster.",
      },
      {
        title: "Delegation and external tools stay inside the ceiling",
        body: "A second agent is a handoff with a job, a payload, and the same running-user ceiling. It is not a mesh that accumulates privileges. An external tool, including one reached through Model Context Protocol, is an integration: its own credential, its own system of record, a timeout, and an idempotency key if it changes anything. Confirm the current managed connection before you name a product feature. The tool does not grant the agent a record the user cannot open.",
      },
    ],
    traps: [
      "Masking will not save an agent. The architecture guidance is explicit that PII masking is off for agents, so you send only the fields the job needs.",
      "A data library of old proposals next to a live price book, with no rule for which wins.",
      "Standard actions turned on because they came with the template, including ones that update money.",
      "Pilot success measured by the people who already have View All.",
    ],
    say: "I bound the job and the running user first. Routing descriptions do not overlap. The agent may draft. It may not commit a price, a credit, or a contract change unless a workflow says so. Masking is not the control on this path. If I have to turn the agent off, the seller and the customer still finish in the product they had before.",
    links: [
      { href: "https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise-trust.html", label: "Agentic trust guidance" },
      { href: "https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise.html", label: "Agentic Enterprise overview" },
    ],
    seeAlso: ["ai", "service", "revenue"],
  },
  {
    id: "ai",
    name: "AI",
    summary: "Prediction, retrieval, and an actor are three designs. The Trust Layer covers the model call. It does not cover the action, the feature store, or the decision a human still owns.",
    owns: [
      "Whether the job is a score, a draft, or an action that changes a record.",
      "What enters the context window, from which source, under which user's rights.",
      "How a model or a prompt is released, evaluated, and rolled back.",
      "The decisions you will not hand to a model even when the demo is accurate.",
    ],
    refuses: [
      "Fine-tuning on closed-won opportunities as a strategy before you can say what decision changes.",
      "Stuffing the account, every contact, and a hundred cases into a prompt 'for context.'",
      "A feature store that includes fields the seller is not allowed to see.",
      "Treating an embedded prompt template and an Agentforce action as the same Trust Layer story.",
    ],
    decisions: [
      {
        title: "Name the kind of AI before the product",
        body: "A lead score is a prediction. A sales email is a draft grounded on records. An agent that updates a subscription is an actor with tools. Einstein features embedded in Sales or Service, a model in your warehouse, and Agentforce can all be in one program and they are not interchangeable. The score does not get to assign the account. The draft does not get to send itself. The actor does not get to be 'just a prompt.'",
      },
      {
        title: "The Trust Layer is the model call, and it differs by path",
        body: "On the current agentic trust guidance, the Trust Layer filters known injection patterns, checks toxicity, logs inference, and relies on a zero-retention commitment with the model provider. Masking of personal data applies to some embedded generative features and is disabled for agents, because masked context makes the agent inaccurate. There is no masking step to lean on when an agent calls a model. The layer does not decide sharing, which records were retrieved, or what the action does next. Zero retention is a contractual commitment, not a switch you can audit from the org, and it does not cover data you stored in Salesforce or Data 360.",
      },
      {
        title: "Context is a design, not a dump",
        body: "Retrieve the passage or the fields the job needs. A full account dump widens the leak and the bill. Ground on the current system of record: the price book or the contract, not a stale PDF that disagrees with it. If Data 360 grounds the answer, the retrieval still has to respect who is allowed to use that profile. Unstructured content needs an owner and a retirement date or you will quote last year's policy. Say the chunk, the metadata filter, and how many passages you will spend. A grounding check asks whether the answer cites a source the user may see. A confident paragraph is not that check.",
      },
      {
        title: "A coding assistant drafts. You still own the design.",
        body: "Cursor, Claude, and Copilot can draft Apex, a test, a diagram, and a first pass at an integration. They do not decide sharing, the grain of a large object, or whether a callout belongs in the transaction. Generated code is reviewed against the same bar as a developer's: bulkified, with sharing, no secret, no second price engine. An eval of an agent measures grounding, refusal, tool choice, and the side effect. It does not measure how fast the assistant wrote the class. A proof of concept uses fake data in a throwaway org and says what it did not test.",
      },
      {
        title: "A model change is a release",
        body: "If a version change moves an approval threshold, a score cutoff, or the tone of a customer email, it ships like metadata. You have an eval set, a rollback, and an owner. You do not discover it on Monday from the forecast. Evals for a drafter ask whether the email is grounded and on-policy. Evals for an actor ask whether it refused, whether it double-posted, and whether a person was required. Admin testers are not that set.",
      },
      {
        title: "Some decisions stay human",
        body: "Do not let a model deny a claim, set a credit decision, terminate a contract, or hide a segment because the average got better. Human oversight is a workflow checkpoint, not a line in a prompt and not a disclaimer under the score. A next-best-offer that skips a region is a policy constraint on the assignment, not a fairness slide. Bring-your-own-model means you own retention, evaluation, drift, and the path that fails closed. You do not get the platform's zero-retention story for free.",
      },
    ],
    traps: [
      "Prompt injection handled only by asking the model to be careful. The action re-checks the record and the operation.",
      "Consumption treated as a surprise. Fan-out, huge context, and an agent that reasons in a loop are the cost design. Do not quote a rate card you have not verified.",
      "Training or fine-tuning on CRM fields the user cannot see, then calling the output safe because it lives in a warehouse.",
      "One eval that is a happy-path demo.",
    ],
    say: "I separate the score, the draft, and the actor. The Trust Layer protects the model call and, for agents, it does not mask. I choose the fields that enter the prompt, I release a model change like code, and I keep a human checkpoint on money, eligibility, and anything I cannot undo. If the model is down, the person still has the ordinary screen.",
    links: [
      { href: "https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise-trust.html", label: "Agentic trust guidance" },
      { href: "https://architect.salesforce.com/docs/architect/well-architected/guide/agentic-enterprise-fairness.html", label: "Agentic fairness guidance" },
      { href: "https://architect.salesforce.com/docs/architect/well-architected/guide/fairness", label: "Fairness pillar" },
    ],
    seeAlso: ["agentforce", "revenue", "sales"],
  },
];

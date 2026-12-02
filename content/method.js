export default {
  title: "How to answer",
  body: `Speak in this order. Interviewers forgive a missing product name. They do not forgive a recommendation with no alternative and no cost.

## The shape

1. **Restate the outcome and the constraint.** Who is harmed if this is wrong, how big the volume is, and what must stay true legally or operationally.
2. **State assumptions you are not going to pretend were in the prompt.** Latency, system of record, countries, and whether the actor is an employee, a partner, a customer, or an agent.
3. **Name two or three real options.** Include the option they expect you to reject.
4. **Choose.** Say the sentence in one breath.
5. **Trade off by pillar.** What got safer, what got slower, what got more expensive, what a person can no longer do unaided.
6. **Name the first risk and the first control.** Not a list of twelve. The one that would embarrass you in production.
7. **Stop.** Ask which assumption they want to break.

## Ninety seconds

Use this when the question is "what would you do?"

> The outcome is \[business result\] for \[actor\], at \[volume\], with \[hard constraint\]. I am assuming \[two assumptions\]. I would not \[rejected option\], because \[specific failure\]. I would \[decision\]. The trade-off is \[pillar\]: we accept \[cost\] to protect \[other pillar\]. The first thing I would instrument is \[signal\], and the first risk I would test is \[risk\].

## Eight minutes, for a capstone

1. Business context and what "good" means in a year. One minute.
2. Landscape: systems of record, systems of engagement, and what stays outside Salesforce. Two minutes.
3. The one diagram: actors, org boundary, integration style, data stores. Two minutes.
4. Security and data, only the decisions that are easy to get wrong. One minute.
5. Delivery and operability: first release, what you are deferring, how you would know it failed. One minute.
6. Two trade-offs and the question you want the panel to push on. One minute.

Do not walk field by field. If they want the sharing model, they will ask. Leave room for them to ask.

## What to draw

Four boxes are enough until a fifth box changes a decision.

- Actors, including the agent and the integration user as actors.
- Salesforce boundary: one org or several, and the experience layer.
- System of record for each major noun: customer, product, order, contract, entitlement.
- Integration style on the arrow: synchronous, event, batch, virtual. Write the latency the business actually accepted.
- The control that keeps the dangerous action safe: sharing scope, human checkpoint, idempotency key.

## When the true answer is "it depends"

It depends is not an answer. This is:

> It depends on whether the user is waiting. If they are, I keep the call synchronous and narrow. If they are not, I move it to an event or a batch and reconcile. I am assuming they are not waiting. Correct me if the order confirmation is on the screen.

## Numbers

Know the shape of the limits: synchronous transactions are small, bulk and async exist because of that, and callouts do not belong on the user-save path at volume. Before an interview, re-read the current Apex governor limits and the [limits cheat sheet](https://developer.salesforce.com/docs/atlas.en-us.salesforce_app_limits_cheatsheet.meta/salesforce_app_limits_cheatsheet/salesforce_app_limits_platform_apexgov.htm). In the room, say "I would confirm the current ceiling" if the number is the kind that moves, then show the arithmetic with the ceiling you stated.

Do not quote license prices from memory.

## What experienced sounds like

- "One owner per field."
- "Private by default, then open it for a reason."
- "The Trust Layer does not grant record access."
- "An instruction is not a control."
- "I would rather archive the history than index my way out of a bad grain."
- "Middleware earns its place at the second or third distinct transformation, not at the first simple call."
- "I can restore metadata from source control. I cannot restore yesterday's accounts from a sandbox."

## What gets you stopped

- A tool tour with no decision.
- Sharing described only as "we will use permission sets."
- Real-time for a feed that changes nightly.
- A multi-org answer that never mentions identity, reporting, or the people who must work across both.
- An agent with a system-mode action "so it can be helpful."
- Certainty about a governor number you have not checked this year.
`,
};

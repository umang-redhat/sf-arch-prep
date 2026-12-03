export default {
  title: "Recommended prep order",
  lede:
    "Five passes. Speak every answer out loud, with the model hidden, and send anything you mark shaky or missed to Revisit before you start the next pass.",
  daily:
    "Each day, start from Revisit, then one 25-minute drill, then about five questions. Leave capstones 33 through 36 until pass 5. The first twelve drills matter more than finishing all fifty.",
  passes: [
    {
      title: "Learn the shape of an answer",
      note: "One sitting. Use this frame from here on.",
      groups: [
        {
          label: "Read",
          links: [
            { href: "#/method", label: "How to answer" },
            { href: "#/pillars/trust", label: "Trust" },
            { href: "#/pillars/reliability", label: "Reliability" },
            { href: "#/pillars/operational-excellence", label: "Operational excellence" },
            { href: "#/pillars/resource-cost", label: "Resource and cost" },
            { href: "#/pillars/fairness", label: "Fairness" },
          ],
        },
        {
          label: "Then only these six cribs",
          cribs: ["sharing", "integration", "ldv", "identity", "gtm", "agents"],
        },
      ],
    },
    {
      title: "Draw the commercial boundaries",
      note: "The spine of the quote-to-cash and center-of-excellence roles. One drill per sitting.",
      groups: [
        {
          label: "Product pages, in this order",
          links: [
            { href: "#/products/gtm", label: "GTM and SaaS" },
            { href: "#/products/sales", label: "Sales Cloud" },
            { href: "#/products/service", label: "Service Cloud" },
            { href: "#/products/revenue", label: "Revenue Cloud" },
            { href: "#/products/experience", label: "Experience Cloud" },
          ],
        },
        { label: "Drills", drills: [37, 38, 39, 19, 43, 44] },
        { label: "Read with drill 44", cribs: ["recognition"] },
      ],
    },
    {
      title: "Defend a design",
      note: "The scenarios a serious interviewer uses after the keyword screen. After each one, do the related questions and score them.",
      groups: [{ label: "Drills, in this order", drills: [1, 5, 4, 8, 10, 14, 16, 27, 29] }],
    },
    {
      title: "Add the 2026 screen",
      note: "After the drills, filter the question bank to the 2026 shift and work that set.",
      groups: [
        {
          label: "Read",
          links: [
            { href: "#/products/agentforce", label: "Agentforce" },
            { href: "#/products/ai", label: "AI" },
          ],
        },
        { label: "Cribs", cribs: ["orchestration", "data360-build", "review"] },
        { label: "Drills", drills: [6, 18, 42, 47, 48, 50] },
        { label: "Then", links: [{ href: "#/questions?era=2026", label: "2026 shift questions" }] },
      ],
    },
    {
      title: "Rehearse the job you will actually walk into",
      note: "Pick one track and finish it before the others.",
      tracks: [
        {
          title: "Center of excellence, Sales and Service",
          note: "Speak one capstone in eight minutes.",
          cribs: ["coe"],
          drills: [49],
          capstones: [33, 34],
        },
        {
          title: "Salesforce technical architect",
          note: "Drill 50 again, then one capstone.",
          cribs: ["review"],
          drills: [46, 50],
        },
        {
          title: "Financial services",
          note: "Only if that role is the one you are taking.",
          cribs: ["industry"],
          drills: [45],
        },
      ],
      groups: [
        {
          label: "Once, at the end",
          note: "A badge is a hiring filter. Confirm the current path on Trailhead before you plan one.",
          cribs: ["certs"],
        },
      ],
    },
  ],
};

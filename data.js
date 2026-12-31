// data.js - Holds learning topics in window.LEARNING_DATA
window.LEARNING_DATA = {
  topics: [
    {
      id: "sample-1",
      title: "SAMPLE: HTML basics",
      category: "web",
      status: "in-progress",
      dateStarted: "2026-01-01",
      lastUpdated: "2026-01-02",
      summary: "Learn the structure and tags of basic HTML to create simple web pages.",
      keyPoints: [
        "Get familiar with the <html>, <head>, and <body> elements.",
        "Understand tags and where content goes."
      ],
      research: [
        {
          note: "Reviewed the W3C HTML spec introductory guide.",
          url: ""
        }
      ],
      practice: [
        {
          task: "Create a simple 'Hello World' page.",
          code: "",
          result: ""
        }
      ],
      mistakesAndDoubts: [
        "Confusion about why the DOCTYPE element is required.",
        "Not knowing about the <title> tag in fundamentals."
      ],
      confidence: 3,
      nextStep: "Practise forms and basic scripts.",
      reviseOn: "2026-01-09",
      log: [
        { date: "2026-01-01", note: "Read the HTML basics guide." },
        { date: "2026-01-02", note: "Wrote a simple page and opened it in a browser." }
      ]
    },
    {
      id: "sample-2",
      title: "SAMPLE: GitHub basics",
      category: "dev",
      status: "parked",
      dateStarted: "",
      lastUpdated: "",
      summary: "Understand how to clone a repo, commit changes, push, and interact with issues and branches.",
      keyPoints: [
        "Clone a remote repository using Git.",
        "Create and push commits.",
        "Navigate commit history and open issues."
      ],
      research: [
        {
          note: "Planned study of repository layout in GitHub UI flow.",
          url: ""
        }
      ],
      practice: [
        {
          task: "Clone a public GitHub project, open an issue, and report a bug.",
          code: "",
          result: ""
        }
      ],
      mistakesAndDoubts: [
        "Seeing unexpected permission messages on first login.",
        "Difficulty locating the commit log and branches."
      ],
      confidence: 3,
      nextStep: "Clone a sample project and follow the onboarding tutorial.",
      reviseOn: "",
      log: [
        { date: "2026-12-28", note: "Identified gaps for GitHub basics study.", url: "" },
        { date: "2026-12-31", note: "Marked as parked to revisit after break.", url: "" }
      ]
    }
  ]
};
```

Check formatting; ensure no ellipses, no stray characters. Now write README? not yet. Let's do it next. I'll provide summary and ask for next step after user.

Proceed: call write for README maybe next turn. First finish with data.js. Then next turn write other files per reply. Good.

Let's execute.</think><tool_call>
<function=write>
<parameter=path>
data.js
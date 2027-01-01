(() => {
    window.LEARNING_DATA = {
      title: "My Learning Tracker",
      topics: [
        {
          id: "T1",
          subject: "Web Development",
          title: "HTML/CSS Foundations",
          category: "web",
          status: "in-progress",
          deadline: "2027-01-10",
          lastUpdated: "2027-01-01",
          summary: "HTML and CSS basics and introduction to front‑end.",
          keyPoints: [],
          doubts: [],
          tasks: [
            { title: "Write initial HTML structure", done: false },
            { title: "Add CSS to match structure", done: false }
          ],
          tests: [
            { date: "2027-01-08", task: "Basics quiz", type: "quiz", result: "not started" }
          ],
          confidence: 3,
          nextReview: "2027-01-10",
          log: [
            {
              date: "2027-01-10",
              minutes: 45,
              lesson: "HTML markup and semantics",
              summary: "Created the index.html skeleton and header.",
              nextAction: "Style CSS and link resources with css"
            }
          ]
        },
        {
          id: "T2",
          subject: "Productivity & Metrics",
          title: "Weekly Hours & Deadlines",
          category: "other",
          status: "not-started",
          deadline: "2027-01-01",
          lastUpdated: "2027-01-01",
          summary: "Log study sessions, track hours, and upcoming deadlines.",
          keyPoints: [],
          doubts: [],
          tasks: [],
          tests: [],
          confidence: 4,
          nextReview: "2027-01-05",
          log: [
            {
              date: "2027-01-01",
              minutes: 15,
              lesson: "Daily planning",
              summary: "Introduced learning tracker, set goals and created log entry",
              nextAction: "Add first actual lesson"
            }
          ]
        }
      ]
    };
})();
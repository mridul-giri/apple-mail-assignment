/** The docs page in reading order. The table of contents and the sections both follow this list. */
export const CONTENTS = [
  { id: "problem", title: "The problem" },
  { id: "data-flow", title: "One rating, from tap to review" },
  { id: "event-model", title: "What is stored" },
  { id: "resolver", title: "How the review is decided" },
  { id: "requirements", title: "The seven data-flow points" },
  { id: "answers", title: "The eight questions" },
  { id: "test-table", title: "Test table" },
  { id: "log-excerpts", title: "Log excerpts" },
  { id: "beyond", title: "Beyond the brief" },
] as const;

export const QUESTIONS = [
  { id: "q1", short: "Interactive or fallback" },
  { id: "q2", short: "Prefetch" },
  { id: "q3", short: "Requests without a tap" },
  { id: "q4", short: "A changed rating" },
  { id: "q5", short: "Written review" },
  { id: "q6", short: "Zaymo and Mailmodo" },
  { id: "q7", short: "100,000 emails" },
  { id: "q8", short: "Klaviyo" },
] as const;

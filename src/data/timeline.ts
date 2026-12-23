export interface TimelineEvent {
  year: string;
  title: string;
  description: string;
  type: "education" | "project" | "hackathon" | "milestone";
  isCurrent?: boolean;
}

export const timelineData: TimelineEvent[] = [
  {
    year: "2025 - Present",
    title: "B.Tech Computer Science Engineering",
    description: "Specializing in Artificial Intelligence and Machine Learning at Parul University, Vadodara, Gujarat.",
    type: "education",
    isCurrent: true,
  },
  {
    year: "Oct – Dec 2026",
    title: "GenAI Developer Intern · JustGenAI Inc. via HiDevs",
    description: "Built a capstone that extracts resume details, compares them with job descriptions and suggests improvements. I continued developing it independently as ANVIK.",
    type: "milestone",
  },
  {
    year: "Aug 2025 – Jan 2026",
    title: "Google Student Ambassador · Parul University",
    description: "Introduced 300+ students to Google AI tools through classroom sessions and a workshop attended by more than 70 students.",
    type: "milestone",
  },
];

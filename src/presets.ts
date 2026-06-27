export interface ResumePreset {
  name: string;
  role: string;
  resumeText: string;
  jobDescription: string;
}

export interface TargetRole {
  id: string;
  name: string;
  jobDescription: string;
  isCustom?: boolean;
}

export const DEFAULT_ROLES: TargetRole[] = [
  {
    id: "frontend",
    name: "Frontend React Engineer",
    jobDescription: `Frontend Developer / React Specialist

Key Requirements:
- Deep expertise in React 18, React Hooks, and typescript.
- Strong proficiency in modern styling systems like Tailwind CSS, CSS Modules, or Styled Components.
- Proficiency in state management solutions (Zustand, Redux Toolkit, or React Context).
- Performance optimization knowledge (lazy loading, virtualized lists, memoization).
- Experience integrating RESTful endpoints and WebSocket connections.`
  },
  {
    id: "fullstack",
    name: "Full Stack Engineer (Node.js/Cloud)",
    jobDescription: `Senior Full Stack Engineer (Cloud / Platform)

We are looking for a Full Stack Engineer with deep cloud and infrastructure experience to deploy, scale, and optimize high-throughput distributed architectures.

Key Requirements:
- Deep experience containerizing services with Docker and deploying clusters in Kubernetes.
- Expert knowledge in Cloud Computing infrastructures (AWS or GCP).
- Experience setting up CI/CD pipelines (GitHub Actions, GitLab CI).
- Strong technical skills in Node.js, TypeScript, PostgreSQL, and distributed database nodes.
- Experience with real-time monitoring tools like Prometheus, Grafana, or Datadog.`
  },
  {
    id: "datascientist",
    name: "Data Scientist & AI Engineer",
    jobDescription: `AI Engineer & Data Specialist

Key Requirements:
- Industry experience building and scaling Machine Learning, NLP, or LLM pipelines.
- Absolute mastery in Python, Pandas, Numpys, Scikit-learn, and SQL query scripting.
- Experience utilizing Gemini API, OpenAI API, LangChain, or agentic frameworks.
- Deep knowledge in relational and vector databases (Pinecone, ChromaDB, PGVector).
- Solid software engineering foundations (Git, Docker, RESTful services).`
  },
  {
    id: "productmanager",
    name: "Product Manager (SaaS & Enterprise)",
    jobDescription: `Senior Technical Product Manager

Key Requirements:
- 4+ years of product management leadership scaling SaaS/enterprise software.
- High competency in agile methodologies, backlog grooming, and drafting complete PRDs.
- Experience defining product metrics (AARRR, north-star metrics) using Mixpanel or Amplitude.
- Strong technical fluency to collaborate with engineering on microservices and API layouts.
- Excellent customer validation and stakeholder communication skills.`
  },
  {
    id: "marketing",
    name: "Director of Growth Marketing",
    jobDescription: `Director of Growth Marketing

We are seeking a metrics-driven, analytical Director of Growth Marketing to manage high-spend customer acquisition campaigns and drive enterprise revenue.

Ideal Requirements:
- Track record of driving 50%+ YoY customer acquisition growth.
- Handled digital advertising budgets of $50k+/month across Google Ads, LinkedIn, and Meta Ads.
- Proficient in A/B testing frameworks, SQL data queries, and advanced cohort cohort retention models.
- Expert-level execution in HubSpot, Salesforce, and automated CRM workflows.`
  }
];

export const PRESETS: ResumePreset[] = [
  {
    name: "Alex Dev (Software Engineer)",
    role: "Software Engineering Project",
    resumeText: `Alex Dev
San Francisco, CA | alex.dev@email.com | (555) 019-2831

PROFESSIONAL SUMMARY
Passionate and dedicated Software Developer with 3+ years of experience writing JavaScript and React. I enjoy collaborating with design teams to build nice web applications. Highly motivated to learn and grow.

WORK EXPERIENCE
Junior UI Engineer | AppFlow Corp
Jan 2024 - Present
- Responsible for building clean React components for the core user dashboard.
- Styled various web landing pages utilizing Tailwind CSS.
- Fixed numerous bug reports related to state mismatches in React.
- Attended weekly standup meetings and contributed to feature scoping discussions.

Frontend Developer | WebStart Inc
Aug 2022 - Dec 2023
- Built client websites using HTML, CSS, JavaScript, and React.
- Improved site layouts and responsiveness across mobile devices.
- Refactored legacy modular layouts into functional React hooks.
- Assisted with deploying static client builds to hosting providers.

EDUCATION
B.S. in Computer Science | Golden Gate University (Class of 2022)

SKILLS
React, JavaScript, HTML, CSS, Git, Tailwind CSS, TypeScript, REST APIs, JSON, Agile methodology.`,
    jobDescription: `Senior Full Stack Engineer (Cloud / Platform)

We are looking for a Senior Full Stack Engineer with deep cloud and infrastructure experience to deploy, scale, and optimize high-throughput distributed architectures.

Key Requirements:
- Deep experience containerizing services with Docker and deploying clusters in Kubernetes.
- Expert knowledge in Cloud Computing infrastructures (AWS, GCP).
- Experience setting up CI/CD pipelines (GitHub Actions, GitLab CI).
- Strong technical skills in Node.js, TypeScript, PostgreSQL, and distributed database nodes.
- Familiarity with monitoring tools like Prometheus, Grafana, or Datadog.`
  },
  {
    name: "Sarah Miller (Marketing Coordinator)",
    role: "Digital Marketing Campaign",
    resumeText: `Sarah Miller
Chicago, IL | sarah.miller@email.com | (312) 555-1209

SUMMARY OF QUALIFICATIONS
Enthusiastic Marketing Associate with practical experience in managing online social media, coordinating email newsletters, and editing blog posts. Skilled at working fast and maintaining relationships with digital influencers.

WORK EXPERIENCE
Digital Marketer | GrowthMedia Co
Feb 2023 - Present
- Handled daily social media platforms including Instagram and LinkedIn.
- Wrote and proofread regular blog posts to drive website engagement.
- Scheduled monthly customer newsletters using Mailchimp templates.
- Coordinated with freelance graphic designers to gather brand assets.

Marketing Assistant | BuzzAgency
May 2021 - Jan 2023
- Supported senior managers with arranging event schedules.
- Answered questions from client inquiries and monitored brand mentions.
- Formatted basic visual templates using Photoshop and Canva.
- Collected tracking data from Google Analytics and dropped them in Excel sheets.

EDUCATION
B.A. in Communications | Illinois Public College (Class of 2021)

SKILLS
Social Media Management, Copywriting, Content Creation, Canva, Mailchimp, Microsoft Office, Google Analytics, Event Coordination.`
  ,
    jobDescription: `Director of Growth Marketing

We are seeking a metrics-driven, analytical Director of Growth Marketing to manage high-spend customer acquisition campaigns and drive enterprise revenue.

Ideal Requirements:
- Track record of driving 50%+ YoY customer acquisition growth.
- Handled digital advertising budgets of $50k+/month across Google Ads, LinkedIn, and Meta Ads.
- Proficient in A/B testing frameworks, SQL data queries, and advanced cohort cohort retention models.
- Expert-level execution in HubSpot, Salesforce, and automated CRM workflows.`
  }
];

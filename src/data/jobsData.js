// src/data/jobsData.js
const jobs = [
  {
    id: "job_001",
    company: "Nimbus Cloud",
    title: "Frontend Engineer",
    location: "Remote",
    type: "Full-time",
    salary: "₹6,00,000 - ₹12,00,000",
    posted: "2025-11-28",
    skills: ["React", "TypeScript", "CSS", "REST APIs"],
    description:
      "Build beautiful, performant user interfaces for our cloud dashboard. You will own UI components, implement polished animations, and collaborate with designers and backend engineers.",
    responsibilities: [
      "Develop and maintain the company dashboard UI using React.",
      "Collaborate with backend to improve API performance.",
      "Write unit/integration tests and participate in code reviews.",
    ],
    applyUrl: "https://nimbus.example.com/careers/frontend-engineer",
  },
  {
    id: "job_002",
    company: "DataForge Labs",
    title: "Junior Data Engineer",
    location: "Bengaluru, India",
    type: "Full-time",
    salary: "₹4,00,000 - ₹8,00,000",
    posted: "2025-12-01",
    skills: ["Python", "SQL", "ETL", "AWS"],
    description:
      "You will help build ETL pipelines and work closely with ML teams to prepare reliable datasets for models.",
    responsibilities: ["Build ETL pipelines", "Monitor data quality", "Write documentation"],
    applyUrl: "https://jobs.dataforge.example/apply/jen",
  },
  {
    id: "job_003",
    company: "ScaleGrid",
    title: "DevOps Intern",
    location: "Hyderabad, India",
    type: "Internship",
    salary: "₹12,000 / month",
    posted: "2025-11-20",
    skills: ["Docker", "Kubernetes", "Bash"],
    description: "6-month internship working with DevOps team to containerize services and automate deployments.",
    responsibilities: ["Containerize microservices", "Automate deployments", "Write runbooks"],
    applyUrl: "https://scalegrid.example/internships/devops",
  },
  {
    id: "job_004",
    company: "BrightHire",
    title: "Product Analyst",
    location: "Mumbai, India",
    type: "Contract",
    salary: "₹5,00,000 - ₹9,00,000",
    posted: "2025-11-15",
    skills: ["SQL", "Tableau", "Data Analysis"],
    description: "Work with Product & Growth teams to measure product metrics and run experiments.",
    responsibilities: ["Design dashboards", "Analyze experiments", "Report insights"],
    applyUrl: "https://brighthire.example/careers/product-analyst",
  },
];

export default jobs;

/**
 * Single source of truth for the site's content. Education, experience and skills come
 * from the résumé; project claims and figures come from each project's README, where the
 * command that produces them is listed. Rendering logic must never hard-code content.
 */

export const profile = {
  name: 'Rishi Chaturvedi',
  subtitle: 'Machine Learning · Data Science · Full-Stack',
  location: 'Vellore, Tamil Nadu, India',
  phone: '9555476714',
  email: 'rishichaturvedi2746@gmail.com',
  github: 'https://github.com/rishichaturvedi2024-dotcom',
  githubUser: 'rishichaturvedi2024-dotcom',
  linkedin: 'https://www.linkedin.com/in/rishi-chaturvedi-11aa20316/',
  summary:
    'Computer Science undergraduate at Vellore Institute of Technology with hands-on experience in Machine Learning, Data Science, and full-stack software development. Builds machine learning applications in Python and tests them against simple baselines. Gained industry exposure to data-driven marketing analytics.',
  focus:
    'Working toward AI, predictive analytics, and scalable software systems. Actively seeking Software Engineering, Machine Learning, or Data Science internship opportunities.',
  vitals: [
    { label: 'Degree', value: 'B.Tech CSE (Internet of Things)' },
    { label: 'Institution', value: 'Vellore Institute of Technology' },
    { label: 'CGPA', value: '9.19 / 10' },
    { label: 'Class of', value: '2028 (expected)' },
  ],
} as const

export type Education = {
  id: string
  institution: string
  degree: string
  location: string
  duration: string
  details: string[]
}

export const education: Education[] = [
  {
    id: 'vit',
    institution: 'Vellore Institute of Technology (VIT)',
    degree: 'B.Tech in Computer Science and Engineering (Internet of Things)',
    location: 'Vellore, Tamil Nadu',
    duration: '2024 — 2028 (Expected)',
    details: [
      'CGPA: 9.19 / 10',
      'Relevant coursework spans Data Structures & Algorithms, Database Management Systems, Operating Systems, Computer Networks, Machine Learning and Artificial Intelligence.',
    ],
  },
]

export type Experience = {
  id: string
  role: string
  organization: string
  location: string
  duration: string
  responsibilities: string[]
  technologies: string[]
}

export const experience: Experience[] = [
  {
    id: 'adfactors',
    role: 'Advertising Strategy & Analytics Intern',
    organization: 'Adfactors Advertising LLP',
    location: 'New Delhi',
    duration: 'June 2026',
    responsibilities: [
      'Collected, cleaned, and analyzed campaign, influencer, retailer, and audience datasets to support data-driven marketing strategies and business decisions.',
      'Evaluated influencer performance using engagement rate, reach, impressions, audience demographics, follower growth, and campaign ROI to optimize campaign planning.',
      'Monitored digital marketing KPIs including CTR, CPC, CPA, CVR, and ROAS to measure campaign effectiveness and identify optimization opportunities.',
      'Supported ML-driven audience segmentation and predictive analytics by validating audience clusters and interpreting model outputs for targeted campaigns.',
      'Developed analytical reports and dashboards while collaborating with cross-functional teams to communicate insights and support strategic decision-making.',
    ],
    technologies: [
      'Data Analysis',
      'Audience Segmentation',
      'Predictive Analytics',
      'Dashboards',
      'Marketing KPIs',
    ],
  },
]

export type Project = {
  id: string
  name: string
  short: string
  kind: string
  highlights: string[]
  technologies: string[]
  github: string
  demo?: string
}

export const projects: Project[] = [
  {
    id: 'support-assistant',
    name: "Customer Support Assistant That Can't Refund You",
    short: 'A local language model answers customers, but only a person can approve an action.',
    kind: 'LLM Application',
    highlights: [
      'Built a support assistant on Ollama and LangGraph that answers from company documents and cites the section it used.',
      'Designed an action gate: the model has no access to the database, so refunds, cancellations and account closures need a supervisor.',
      'Blocks replies that contain a figure missing from the sources or claim that an action was taken.',
      'Trained a request classifier that catches 116 of 120 requests in the Banking77 test split with 29 false alarms in 2,919, against 91 and 79 for keyword rules.',
    ],
    technologies: ['Python', 'LangGraph', 'Ollama', 'RAG', 'FastAPI', 'Scikit-learn'],
    github: 'https://github.com/rishichaturvedi2024-dotcom/customer_support_system',
  },
  {
    id: 'solar-monitor',
    name: 'Solar Fault Monitor',
    short: 'Tells a passing cloud from a faulty solar panel.',
    kind: 'IoT & Machine Learning',
    highlights: [
      'Compares measured power with what the sunlight should produce, so a cloud raises no alert but a fault does.',
      'Finds 74% of simulated faults within 10 daylight hours, against 39% for the usual comparison with a clear sky.',
      'Tuned on one fortnight and tested on the next, with different simulated sites. The weather is real NASA data; the array and its faults are simulated.',
      'Streams readings over MQTT, checks every message, and names the likely cause of an alert.',
    ],
    technologies: ['Python', 'MQTT', 'pvlib', 'FastAPI', 'Pandas'],
    github: 'https://github.com/rishichaturvedi2024-dotcom/Solar-Panel-Efficiency-Optimizer',
  },
  {
    id: 'or-scheduler',
    name: 'Operating Room Scheduler',
    short: 'Plans a day of operations without booking any room or person twice.',
    kind: 'Optimisation',
    highlights: [
      'Cuts overtime from 482 to 215 minutes a day against the best simple rule, over 150 simulated days, using constraint programming.',
      'Sets each slot from a duration estimate plus a buffer learned on held-out days.',
      'Checks every schedule with a separate validator that shares no code with the planners.',
      'Tested my original idea, a graph neural network over surgical teams, fairly and reported that it did not help.',
    ],
    technologies: ['Python', 'OR-Tools', 'Scikit-learn', 'FastAPI'],
    github: 'https://github.com/rishichaturvedi2024-dotcom/llm-gnn-or-scheduler',
  },
]

export type SkillGroup = { id: string; label: string; items: string[] }

export const skillGroups: SkillGroup[] = [
  { id: 'lang', label: 'Languages', items: ['Python', 'Java', 'C++', 'C', 'JavaScript', 'TypeScript'] },
  {
    id: 'ml',
    label: 'Machine Learning',
    items: ['Scikit-learn', 'PyTorch', 'Regression', 'Classification', 'Feature Engineering', 'Model Evaluation'],
  },
  {
    id: 'ds',
    label: 'Data Science',
    items: ['Pandas', 'NumPy', 'Matplotlib', 'EDA', 'Statistical Analysis', 'Data Visualization'],
  },
  {
    id: 'ai',
    label: 'AI Frameworks',
    items: ['LangChain', 'LangGraph', 'CrewAI', 'AutoGen', 'RAG', 'Ollama', 'FAISS'],
  },
  {
    id: 'web',
    label: 'Web & Data',
    items: ['Flask', 'React', 'REST APIs', 'HTML/CSS', 'SQL', 'MySQL', 'MongoDB'],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: ['Git', 'GitHub', 'Docker', 'Linux', 'VS Code', 'Jupyter Notebook', 'Postman'],
  },
  {
    id: 'core',
    label: 'Core Concepts',
    items: ['Data Structures & Algorithms', 'OOP', 'Operating Systems', 'Computer Networks', 'DBMS'],
  },
]

export type Achievement = {
  id: string
  event: 'pulsar' | 'supernova'
  title: string
  issuer: string
  detail: string
  link?: string
  tags?: string[]
}

export const achievements: Achievement[] = [
  {
    id: 'ibm-agentic-ai',
    event: 'pulsar',
    title: 'IBM Agentic AI Certification',
    issuer: 'IBM',
    detail:
      'Hands-on experience with LangChain, LangGraph, CrewAI, AutoGen, RAG, MCP, and A2A protocols for building multi-agent AI workflows.',
    link: 'https://courses.ibmcep.cognitiveclass.ai/certificates/4d2a09e64cdf495885203603c81aa27f',
    tags: ['LangChain', 'LangGraph', 'CrewAI', 'AutoGen', 'RAG', 'MCP', 'A2A'],
  },
  {
    id: 'cgpa',
    event: 'supernova',
    title: 'CGPA 9.19 / 10',
    issuer: 'Vellore Institute of Technology',
    detail:
      'Cumulative grade point average across the B.Tech CSE (Internet of Things) programme, 2024 — 2028 (expected).',
  },
]

export const coursework = [
  'Data Structures & Algorithms',
  'Database Management Systems',
  'Operating Systems',
  'Computer Networks',
  'Machine Learning',
  'Artificial Intelligence',
]

export const contactChannels = [
  { id: 'email', label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
  { id: 'github', label: 'GitHub', value: profile.githubUser, href: profile.github },
  { id: 'linkedin', label: 'LinkedIn', value: 'rishi-chaturvedi-11aa20316', href: profile.linkedin },
  { id: 'phone', label: 'Phone', value: profile.phone, href: `tel:${profile.phone}` },
] as const

/**
 * Single source of truth: transcribed from rishi_chaturvedi_resume_v2_1.pdf.
 * Nothing here is invented. Rendering logic must never hard-code content.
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
    'Computer Science undergraduate at Vellore Institute of Technology with hands-on experience in Machine Learning, Data Science, and full-stack software development. Built end-to-end ML applications using Python, Flask, React, and Scikit-learn, and gained industry exposure to data-driven marketing analytics.',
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
    id: 'student-performance',
    name: 'Student Performance Analytics & Prediction System',
    short: 'Predicts student academic performance from demographic and educational data.',
    kind: 'ML Web Application',
    highlights: [
      'Built an end-to-end machine learning web application to predict student academic performance using demographic and educational data.',
      'Engineered data preprocessing, feature extraction, and exploratory data analysis pipelines using Pandas and NumPy.',
      'Trained and compared Linear Regression and Random Forest models using RMSE, MAE, and R² evaluation metrics.',
      'Developed RESTful APIs with Flask and integrated them into a responsive React frontend for real-time predictions.',
    ],
    technologies: ['Python', 'Flask', 'React', 'Scikit-learn', 'Pandas'],
    github: 'https://github.com/rishichaturvedi2024-dotcom/student-performance-ml-app',
  },
  {
    id: 'solar-optimizer',
    name: 'Solar Panel Efficiency Optimizer',
    short: 'Evaluates solar panel efficiency and energy generation trends.',
    kind: 'Data Analytics Platform',
    highlights: [
      'Designed a data analytics platform to evaluate solar panel efficiency and energy generation trends.',
      'Automated data cleaning, preprocessing, and transformation pipelines to improve scalability and analysis efficiency.',
      'Performed statistical analysis to identify factors influencing energy output and system performance.',
      'Created visualizations and performance dashboards using Matplotlib to support optimization and decision-making.',
    ],
    technologies: ['Python', 'Pandas', 'NumPy', 'Matplotlib'],
    github: 'https://github.com/rishichaturvedi2024-dotcom/Solar-Panel-Efficiency-Optimizer',
  },
  {
    id: 'stablecoin',
    name: 'StableCoin Monitoring System',
    short: 'Monitors and validates stablecoin transactions at scale.',
    kind: 'Blockchain Analytics Platform',
    highlights: [
      'Developed a blockchain analytics platform for monitoring and validating stablecoin transactions.',
      'Designed modular validation pipelines for efficient large-scale blockchain transaction processing.',
      'Implemented scalable monitoring workflows emphasizing performance, maintainability, and fault tolerance.',
    ],
    technologies: ['TypeScript', 'Blockchain Analytics', 'Distributed Systems'],
    github: 'https://github.com/rishichaturvedi2024-dotcom/StableCoinMonitoringSystem',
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

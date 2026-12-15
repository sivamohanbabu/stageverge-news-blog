export type ExperienceTrack =
  | "All"
  | "Training & Corporate L&D"
  | "AI & 3D Explorers"
  | "Omniverse & Digital Twins"
  | "Full-Stack & Cloud";

export type AuthorProject = {
  name: string;
  repo: string;
  track: Exclude<ExperienceTrack, "All">;
  summary: string;
  stack: string[];
  url: string;
  highlight: string;
};

export const AUTHOR_PROFILE = {
  name: "Siva Veludurthi",
  handle: "sivamohanbabu",
  initials: "SV",
  role: "Training & Development · Corporate Trainer · AI Systems Builder",
  location: "Hyderabad, India",
  bio: "Working in Training & Development and Corporate Training alongside AI systems & software engineering—delivering enterprise bootcamps, NVIDIA DGX & Omniverse enablement hubs, interactive 3D AI explorers, and Next.js & Python platforms.",
  website: "https://sattjiva.com",
  stagevergeUrl: "https://stageverge.com",
  githubUrl: "https://github.com/sivamohanbabu",
  image: "/images/author-workspace.jpg",
  tracks: [
    "All",
    "Training & Corporate L&D",
    "AI & 3D Explorers",
    "Omniverse & Digital Twins",
    "Full-Stack & Cloud",
  ] as ExperienceTrack[],
  skills: [
    "Corporate Training",
    "Curriculum Design",
    "L&D Enablement",
    "TypeScript",
    "Next.js",
    "React",
    "Python",
    "OpenUSD",
    "NVIDIA Isaac Sim",
    "Three.js / 3D",
    "FastAPI",
    "Docker",
    "Kubernetes",
  ],
  experienceHighlights: [
    {
      period: "Training & Development · Corporate Trainer",
      title: "Corporate Training, Technical Curricula & Enablement Hubs",
      detail:
        "Designs and delivers corporate technical training and hands-on L&D programs—including a 7-module Agentic AI curriculum, a 30-day GenAI & Python bootcamp, and interactive NVIDIA DGX & Omniverse L&D portals.",
    },
    {
      period: "AI & Multimodal Systems",
      title: "Interactive 3D Paper & Model Architecture Explorers",
      detail:
        "Created browser-based 3D visualizers for foundational research architectures—Transformer, ViT, CLIP, SigLIP, BLIP/BLIP-2, and LLaVA—plus medical imaging pipelines with YOLO and FastAPI.",
    },
    {
      period: "Simulation & Digital Twins",
      title: "NVIDIA DGX Spark & OpenUSD Datacenter Twins",
      detail:
        "Built multi-rack AI datacenter power & thermal digital twins, OpenUSD scenes, and Isaac Sim workflows alongside hardware and Omniverse training hubs.",
    },
    {
      period: "Full-Stack & Cloud Engineering",
      title: "Production Web Platforms & Developer Tooling",
      detail:
        "Engineered containerized MERN e-commerce with atomic inventory locking and HMAC-SHA256 settlement, Next.js publishing platforms (StageVerge), and Kubernetes/Python diagnostic tools.",
    },
  ],
  projects: [
    {
      name: "Agentic AI Engineering Curriculum",
      repo: "agentic-ai-gemini-curriculum",
      track: "Training & Corporate L&D",
      summary:
        "All-paces, 7-module (28-lab) hands-on corporate training curriculum covering Google Gemini, NVIDIA NeMo Retriever, RAGAS evaluation, and agentic workflows.",
      stack: ["Corporate Training", "Curriculum Design", "Python"],
      url: "https://github.com/sivamohanbabu/agentic-ai-gemini-curriculum",
      highlight: "7 Modules · 28 Labs",
    },
    {
      name: "GenAI & Python Daily Bootcamp",
      repo: "python-ai-daily-bootcamp",
      track: "Training & Corporate L&D",
      summary:
        "30-day code-first Generative AI & Python engineering bootcamp pairing daily live builds and starter labs with landmark AI research papers.",
      stack: ["Corporate Training", "Curriculum Design", "Python"],
      url: "https://github.com/sivamohanbabu/python-ai-daily-bootcamp",
      highlight: "30-Day Bootcamp",
    },
    {
      name: "NVIDIA Hardware, DGX & Innovations Hub",
      repo: "nvidia-hardware-dgx-training-hub",
      track: "Training & Corporate L&D",
      summary:
        "Interactive Training & Development Specialist portal covering 7 NVIDIA chip families, 11 DGX systems, system finder tools, and L&D knowledge-check quizzes.",
      stack: ["L&D Enablement", "Corporate Training"],
      url: "https://github.com/sivamohanbabu/nvidia-hardware-dgx-training-hub",
      highlight: "L&D Training Hub",
    },
    {
      name: "Omniverse & OpenUSD Training Hub",
      repo: "omniverse-research-projects-hub",
      track: "Training & Corporate L&D",
      summary:
        "Role-based training & certification portal for Students, Faculty, SMEs, and Enterprise L&D teams across OpenUSD, Isaac Sim, and Physical AI.",
      stack: ["L&D Enablement", "OpenUSD", "NVIDIA Isaac Sim"],
      url: "https://github.com/sivamohanbabu/omniverse-research-projects-hub",
      highlight: "Enterprise L&D",
    },
    {
      name: "StageVerge",
      repo: "stageverge-news-blog",
      track: "Full-Stack & Cloud",
      summary:
        "Official publication, live multi-source tech wire, and training portfolio built with Next.js static export and a built-in AI Copilot.",
      stack: ["TypeScript", "Next.js", "React"],
      url: "https://github.com/sivamohanbabu/stageverge-news-blog",
      highlight: "Newsroom & Live Wire",
    },
    {
      name: "DGX Spark Isaac Datacenter Quickstart",
      repo: "dgx-spark-isaac-datacenter-quickstart",
      track: "Omniverse & Digital Twins",
      summary:
        "OpenUSD scene, Python scripts, and renders for building a datacenter digital twin from scratch on NVIDIA DGX Spark with Isaac Sim 6.2.0.",
      stack: ["Python", "OpenUSD", "NVIDIA Isaac Sim"],
      url: "https://github.com/sivamohanbabu/dgx-spark-isaac-datacenter-quickstart",
      highlight: "Isaac Sim 6.2.0",
    },
    {
      name: "DC Power & Thermal Twin",
      repo: "dc-power-thermal-twin",
      track: "Omniverse & Digital Twins",
      summary:
        "Multi-rack AI data center power and thermal digital twin simulation built for NVIDIA DGX Spark.",
      stack: ["Python", "OpenUSD", "NVIDIA Isaac Sim"],
      url: "https://github.com/sivamohanbabu/dc-power-thermal-twin",
      highlight: "Thermal Simulation",
    },
    {
      name: "LLaVA & Vision-Language 3D Explorers",
      repo: "llava-3d-explorer",
      track: "AI & 3D Explorers",
      summary:
        "Series of interactive 3D architecture explorers covering Transformer, ViT, CLIP, SigLIP, BLIP-2, and LLaVA research papers.",
      stack: ["Three.js / 3D", "React", "TypeScript"],
      url: "https://github.com/sivamohanbabu/llava-3d-explorer",
      highlight: "6 Paper Explorers",
    },
    {
      name: "Brain Tumor Detection with YOLO",
      repo: "brain-tumor-detection-yolo",
      track: "AI & 3D Explorers",
      summary:
        "MRI preprocessing, YOLO object detection, explainable AI (XAI) overlays, and FastAPI inference serving.",
      stack: ["Python", "FastAPI"],
      url: "https://github.com/sivamohanbabu/brain-tumor-detection-yolo",
      highlight: "Computer Vision + XAI",
    },
    {
      name: "Containerized MERN E-Commerce Platform",
      repo: "ecommerce-platform",
      track: "Full-Stack & Cloud",
      summary:
        "End-to-end e-commerce architecture with atomic inventory locking, HMAC-SHA256 payment settlement, and automated PDFKit GST invoicing.",
      stack: ["React", "Docker", "Kubernetes"],
      url: "https://github.com/sivamohanbabu/ecommerce-platform",
      highlight: "Atomic Payments",
    },
  ] as AuthorProject[],
};

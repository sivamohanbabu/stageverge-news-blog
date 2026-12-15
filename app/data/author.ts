export type ExperienceTrack =
  | "All"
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
  role: "Software Engineer & AI Systems Builder",
  location: "Hyderabad, India",
  bio: "Software engineer building across interactive AI architecture explorers, NVIDIA Omniverse / OpenUSD datacenter digital twins, and full-stack Next.js & Python web platforms.",
  website: "https://sattjiva.com",
  stagevergeUrl: "https://stageverge.com",
  githubUrl: "https://github.com/sivamohanbabu",
  image: "/images/author-workspace.jpg",
  tracks: [
    "All",
    "AI & 3D Explorers",
    "Omniverse & Digital Twins",
    "Full-Stack & Cloud",
  ] as ExperienceTrack[],
  skills: [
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
      name: "StageVerge Pulse",
      repo: "stageverge-news-blog",
      track: "Full-Stack & Cloud",
      summary:
        "Sony-inspired global newsroom and live multi-source tech wire built with Next.js static export and local Ollama briefing.",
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

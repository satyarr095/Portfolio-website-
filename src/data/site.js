import resume from "../assets/documents/Satya_M_AI_Engineer_Resume.pdf";

export const profile = {
  name: "Satya Mothukuri",
  role: "AI / GenAI engineer",
  location: "Chennai, India",
  email: "satyamothukuri081@gmail.com",
  phone: "+91 93606 37108",
  phoneHref: "tel:+919360637108",
  github: "https://github.com/satyarr095",
  linkedin: "https://www.linkedin.com/in/satyamothukuri190701195",
  resume,
  years: "4 years",
  since: "Since June 2023",
};

export const projects = [
  {
    id: "copyeditor",
    index: "01",
    name: "Dictera CopyEditor",
    line: "Style-guide editing that answers in under 30 seconds.",
    summary:
      "A multi-model copy desk that checks formatting, grammar, spelling, and house style while an editor is still in the document.",
    problem:
      "Editors waited three to five minutes for every API pass. Long jobs broke concentration, and style rules lived in people’s heads instead of the product.",
    built: [
      "Replaced blocking REST calls with a WebSocket channel so suggestions stream as the models finish, cutting a typical response from 3–5 minutes to under 30 seconds.",
      "Built the platform from scratch with React, Node.js, and Python, and wired fine-tuned Claude and OpenAI models to enforce style guidelines.",
      "Automated formatting, grammar, spelling, and style checks, with document chunking so large manuscripts stay responsive.",
    ],
    outcome: "3–5 min → under 30 sec",
    stack: ["React", "Node.js", "Python", "WebSockets", "Claude", "OpenAI"],
  },
  {
    id: "coursegen",
    index: "02",
    name: "Dictera Course Generator",
    line: "An instructional-design copilot that cut course authoring time by 85%.",
    summary:
      "A multi-stage pipeline that turns a conversation about learning outcomes into a validated course outline and streamed section drafts.",
    problem:
      "Instructional designers assembled outcomes, outlines, and section copy by hand. Each regeneration meant waiting on a long synchronous job.",
    built: [
      "Designed a maker–checker–refiner flow: outcomes map, outline, then section authoring, aligned to each tenant’s style rules.",
      "Shipped WebSocket delivery from the browser through a backend relay into the AI service, so authors watch tokens land in the editor.",
      "Hardened outputs with JSON schema validation, a checker bypass when a draft is already clean, MarkItDown grounding for uploads, course imagery, and usage tracking with Sentry and LangChain.",
    ],
    outcome: "85% less authoring time",
    stack: [
      "FastAPI",
      "LangChain",
      "AWS Bedrock",
      "Claude",
      "Node.js",
      "React",
      "WebSockets",
    ],
  },
  {
    id: "pagepilot",
    index: "03",
    name: "PagePilot",
    line: "Ask a question of any document, including thousand-page files.",
    summary:
      "A multimodal RAG product for research papers, contracts, financial reports, and manuals — text, tables, and figures in one retrieval path.",
    problem:
      "People needed answers buried in long PDFs. Plain text extraction dropped tables and images, which is where the actual numbers lived.",
    built: [
      "Ran high-resolution OCR so files of 1,000+ pages stay searchable, including scans.",
      "Built a multimodal RAG pipeline with Python, unstructured.io, and LangChain that keeps text, tables, and images in the same index.",
      "Chunked and summarized with GPT-4o and stored embeddings in ChromaDB for semantic retrieval.",
    ],
    outcome: "1,000+ page documents",
    stack: ["Python", "LangChain", "GPT-4o", "ChromaDB", "unstructured.io", "OCR"],
  },
  {
    id: "alttext",
    index: "04",
    name: "Equalsense AltText",
    line: "Accessible image descriptions, built to cover more than 100,000 images.",
    summary:
      "A SaaS pipeline that writes alt text at catalog scale, after a TypeScript migration that kept the product fast under load.",
    problem:
      "Publishers cannot describe every image by hand. The previous stack was slow to load, and the volume target was six figures of assets.",
    built: [
      "Moved services to TypeScript and tightened the UI so pages stay light under real traffic.",
      "Shipped automated alt-text generation with React on the front and Node.js on the back, sized for 100,000+ images.",
      "Improved the editing surface so teams can review generated descriptions without fighting the interface.",
    ],
    outcome: "100,000+ images",
    stack: ["TypeScript", "React", "Node.js", "GenAI"],
  },
];

export const roles = [
  {
    id: "hurix",
    company: "HurixDigital",
    title: "Software engineer",
    dates: "Jun 2023 — Nov 2026",
    length: "3 years 5 months",
    place: "Chennai, India",
    blurb:
      "Production GenAI for publishing and learning. Four products, one job: take a slow manual workflow and make it something an editor can trust in the loop.",
    points: [
      "Dictera CopyEditor — real-time style, grammar, and formatting review. WebSockets replaced REST and dropped response time from 3–5 minutes to under 30 seconds.",
      "Dictera Course Generator — conversational outcomes intake, validated JSON outlines, and streamed section writing. Course-generation time fell by 85%.",
      "PagePilot — question answering over mixed documents, with OCR, multimodal chunking, and ChromaDB retrieval for files past a thousand pages.",
      "Equalsense AltText — TypeScript migration and an alt-text service built to cover more than 100,000 images.",
    ],
  },
];

export const principles = [
  {
    kicker: "01",
    title: "Latency is part of the product",
    body: "A correct answer that arrives after the person has switched tabs is a failed feature. I default to streamed sockets when a model call would otherwise freeze the screen.",
  },
  {
    kicker: "02",
    title: "Models write drafts. Schemas decide",
    body: "JSON contracts, a checker pass, and a bypass when the draft is already clean. The model does not get the last word on what lands in a database.",
  },
  {
    kicker: "03",
    title: "Ship the whole path",
    body: "Intake, generation, grounding on the user’s files, imagery, cost tracking, and a way to see failures. A demo that cannot be audited is not a product.",
  },
];

export const certifications = [
  {
    id: "aws-saa",
    name: "AWS Certified Solutions Architect – Associate",
    issuer: "Amazon Web Services",
    mark: "aws",
    /* The number on the certificate. Anyone can check it at the href. */
    code: "d42c6a9f17b94ff0a659debf9b3fbc5b",
    codeLabel: "Validation number",
    href: "https://www.credly.com/badges/03442e65-2d45-4d41-b42c-b7383bcbd106/public_url",
    hrefLabel: "Open Credly badge",
  },
  {
    id: "claude-foundations",
    name: "Claude Certified Developer – Foundations",
    issuer: "Anthropic",
    mark: "claude",
    code: "dffa5d98-ff0c-4e32-ac6f-926cf5a0dff0",
    codeLabel: "Badge ID",
    href: "https://www.credly.com/badges/dffa5d98-ff0c-4e32-ac6f-926cf5a0dff0/public_url",
    hrefLabel: "Open Credly badge",
  },
];

export const education = {
  degree: "B.E. Computer Science and Engineering",
  school: "Rajalakshmi Engineering College",
  dates: "2019 — 2023",
  detail: "CGPA 8.3",
};

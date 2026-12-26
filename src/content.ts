// Every fact and promise on the site lives here, so it can be edited without touching layout.

export const EMAIL = "workwithzhiva@gmail.com";
export const GITHUB = "https://github.com/codewithzhiva";

/** Studio hours in Indian time, as minutes after midnight. PLACEHOLDER: confirm before launch. */
export const STUDIO_HOURS: [number, number][] = [
  [6 * 60, 9 * 60],
  [19 * 60, 23 * 60],
];

export const CITIES = [
  { name: "New York", zone: "America/New_York" },
  { name: "San Francisco", zone: "America/Los_Angeles" },
  { name: "Toronto", zone: "America/Toronto" },
  { name: "London", zone: "Europe/London" },
  { name: "Berlin", zone: "Europe/Berlin" },
  { name: "Sydney", zone: "Australia/Sydney" },
];

export interface Service {
  id: string;
  name: string;
  /** Starting price in USD. null means quoted per project. */
  price: number | null;
  /** Typical working days. PLACEHOLDER: confirm before launch. */
  days: number;
  gets: string;
  not?: string;
}

export const SERVICES: Service[] = [
  { id: "landing", name: "Landing page", price: 199, days: 3, gets: "One responsive page from your design or a simple brief, with a contact form and basic SEO.", not: "copywriting, photography, brand identity" },
  { id: "site", name: "Business website", price: 499, days: 7, gets: "Up to five pages, editable content, analytics, and deployment to your host.", not: "online shop, translations, ongoing content" },
  { id: "dashboard", name: "Interactive dashboard", price: 699, days: 10, gets: "Charts, filters and exports on top of an API or database you already have.", not: "building the data source, user billing" },
  { id: "api", name: "API integration", price: 149, days: 2, gets: "One documented third-party API connected, with error handling and retries.", not: "undocumented APIs, vendor fees" },
  { id: "automation", name: "Workflow automation", price: 249, days: 4, gets: "One repetitive process automated end to end, with failure alerts and a short handover.", not: "third-party subscriptions" },
  { id: "custom", name: "MVP or internal AI tool", price: null, days: 0, gets: "Something bigger. We agree on the smallest useful version first, then I quote it." },
];

export const PROMISES = [
  { title: "Confidential by default", text: "I sign your NDA before I see a file. Your client's name never appears in my portfolio." },
  { title: "Matches the file", text: "Spacing, type and states follow your design. Where the file is silent, I ask before I guess." },
  { title: "You own all of it", text: "Code goes into your repository, under your account. No licence fees, no lock-in." },
];

export const STEPS = [
  { title: "Send it", text: "A design, a rough brief or a problem you're tired of." },
  { title: "Agree on it", text: "You get the scope, price and date in writing before I start." },
  { title: "Watch it", text: "It grows on a private link you can open at any time." },
  { title: "Keep it", text: "Code, access and a short handover are yours at the end." },
];

export const PROJECTS = [
  { name: "Orchestra API", repo: "orchestra-api", does: "Runs teams of AI agents from a simple JSON plan, and streams what each one is doing.", learned: "Long jobs belong in a queue, with progress people can watch.", stack: "TypeScript, Fastify, LangGraph, Redis" },
  { name: "Orchestra UI", repo: "orchestra-ui", does: "A drag-and-drop canvas for building those agent plans and watching them run.", learned: "A complicated system becomes usable once you can see it move.", stack: "React, React Flow, TypeScript" },
  { name: "LLM Gateway", repo: "llm-gateway", does: "One address for many AI models. It limits usage, reuses answers and switches provider when one fails.", learned: "Two people asking the same thing shouldn't cost you twice.", stack: "Fastify, Redis, Qdrant, SQLite" },
  { name: "LLM Observatory", repo: "llm-observatory", does: "Shows what an AI app did, how long it took and what it cost, on your own servers.", learned: "Put a queue in front, and a burst of traffic never slows the app being measured.", stack: "OpenSearch, NATS, Grafana, React" },
  { name: "LLM Evals", repo: "llm-evals", does: "Grades AI answers for whether they are true to the source, relevant and supported.", learned: "\"Looks right\" is not a test. Give it a score you can track.", stack: "Fastify, SQLite, TypeScript" },
  { name: "RAG Chat", repo: "rag-chat", does: "Lets you ask questions of your own documents, without sending them to anyone.", learned: "People trust an answer more when they can open its source.", stack: "React, Hono, Qdrant, Ollama" },
  { name: "Orchestra MCP", repo: "orchestra-mcp", does: "Connects all of the above to Claude Desktop or Cursor with one config entry.", learned: "Four clear tools are more useful than access to everything.", stack: "Node.js, MCP, TypeScript" },
  { name: "Durable Workflows", repo: "durable-workflows", does: "Runs multi-step processes that survive crashes, retry safely and can be replayed.", learned: "Failure is the normal case. Save every step, and a crash becomes a pause.", stack: "Node.js, no framework" },
];

export const DEMOS = [
  { name: "Tern House", href: "/tern-house/", image: "/tern-house.jpg", kind: "Business website", does: "A guesthouse you can only walk to at low tide. Drag through the day, then try booking a room." },
  { name: "Rook Lane Coffee", href: "/dashboard/", image: "/dashboard.jpg", kind: "Interactive dashboard", does: "A coffee roaster's cash at a glance. Change the dates, search the payments, export the file." },
];

export const NEXT = [
  { when: "Now", text: "Building websites, dashboards and integrations for agencies and growing businesses, one clear scope at a time." },
  { when: "Next", text: "More internal AI tools that run on your own servers, so private data stays private." },
  { when: "After that", text: "Small products of my own, starting with the problems I keep meeting in client work." },
];

export const FAQ = [
  { q: "Can you work under our agency's name?", a: "Yes. I can use your repository, your project board and your email domain, and stay out of client calls or join as part of your team." },
  { q: "What does \"starts at\" mean?", a: "It's the price for exactly the scope listed. If your project needs more, I quote the difference before I start, never after." },
  { q: "What if it isn't right?", a: "Two rounds of changes are included. If something doesn't match the agreed design, I fix it and it doesn't count as a round." },
  { q: "Do you use AI to write code?", a: "Yes, it's part of how I work quickly. I read, test and answer for everything I hand over. If your client's rules don't allow it, tell me and I'll work without it." },
  { q: "What is \"Try a build\"?", a: "You send one section of a real design. If it suits what I do, I build it as a private preview, so you can judge the quality before committing. I take a limited number." },
];

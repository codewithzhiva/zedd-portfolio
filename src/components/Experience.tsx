
import { useState } from "react";

interface Bullet {
  text: string;
  metrics?: string[];
}

interface Experience {
  company: string;
  role: string;
  period: string;
  highlights?: string[];
  description: Bullet[];
}

const renderBullet = (bullet: Bullet) => {
  if (!bullet.metrics || bullet.metrics.length === 0) {
    return bullet.text;
  }

  const pattern = bullet.metrics
    .map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const parts = bullet.text.split(new RegExp(`(${pattern})`, "g"));

  return parts.map((part, i) =>
    bullet.metrics!.includes(part) ? (
      <span key={i} className="text-retro-green font-mono font-medium">
        {part}
      </span>
    ) : (
      part
    )
  );
};

export const Experience = () => {
  const [activeTab, setActiveTab] = useState(0);

  const experiences: Experience[] = [
    {
      company: "Nike",
      role: "Software Engineer II",
      period: "Jul 2025 – Present",
      highlights: ["~$370K saved", "143 PRs", "AOSS", "EKS", "NestJS", "WAF"],
      description: [
        {
          text: "Drove ~$370K in annualised AWS savings — ~$70K by redesigning a mass-export flow that unlocked RDS right-sizing from 8XL to XL, and ~$300K via a self-originated, metric-backed cost-optimisation plan across the platform AWS account, executed to full realisation.",
          metrics: ["~$370K", "~$70K", "8XL to XL", "~$300K"]
        },
        {
          text: "Independently built a full workstream as single engineer of record: repo structure, CI/CD pipeline, and an Amazon OpenSearch Serverless (AOSS) foundation powering the platform's Quick Search.",
          metrics: ["single engineer of record"]
        },
        {
          text: "Led the OpenSearch Managed → Serverless (AOSS) migration end-to-end: OSI pipeline implementation, schema and ingestion design, index creation, alerting, and legacy cluster decommission.",
          metrics: ["end-to-end"]
        },
        {
          text: "Shipped mass-export integration into a new product-costing platform in 4 days using an AI-augmented workflow (Cursor + context engineering); mentored the squad on the same practices.",
          metrics: ["4 days"]
        },
        {
          text: "Stood up a quote-management backend from scratch: NestJS service, Jenkins CI/CD pipeline, Lambda architecture analysis, authenticator Lambda, and WAF implementation."
        },
        {
          text: "Hardened platform infrastructure via EKS/Kubernetes upgrades, nginx → load-balancer migration, and remediation of high-risk vulnerabilities across services.",
          metrics: ["high-risk"]
        },
        {
          text: "Merged 143 PRs (84.6% merge rate, 80% within 24h), reviewed 87 PRs across 30 repos, and closed 59 stories across 6 initiatives — earning 3 peer-recognition awards and an \"Exceeds Expectations\" rating.",
          metrics: ["143 PRs", "84.6%", "80% within 24h", "87 PRs", "30 repos", "59 stories"]
        }
      ]
    },
    {
      company: "Anko (SDE-II)",
      role: "Software Engineer (SDE-II)",
      period: "Oct 2023 – Jun 2025",
      description: [
        { text: "Architected and maintained Node.js microservices powering core business workflows, improving scalability and reducing service coupling." },
        { text: "Developed real-time React web applications using WebSockets and RTK Query, improving user experience across internal tools." },
        { text: "Integrated Microsoft Graph APIs to connect Microsoft 365 services into the application ecosystem." },
        { text: "Leveraged AWS services (Lambda, S3, EC2, SQS, SSM, Secrets Manager, ECS, Serverless) for cloud-native deployments and secure configuration management." },
        { text: "Processed high-volume event streams using Kafka, enabling reliable async communication between microservices." }
      ]
    },
    {
      company: "Anko (ASE)",
      role: "Associate Software Engineer",
      period: "Oct 2021 – Oct 2023",
      description: [
        { text: "Built RESTful APIs for microservice architecture using Node.js, enabling modular and independently deployable services." },
        { text: "Developed responsive UI components using React.js aligned to product specifications." },
        { text: "Managed and evolved MongoDB/DocumentDB schemas to support evolving business requirements while maintaining data integrity." }
      ]
    },
    {
      company: "Verticurl",
      role: "Associate Marketing Engineer",
      period: "Dec 2020 – Sep 2021",
      description: [
        { text: "Developed and executed digital marketing campaigns for multinational corporations, managing end-to-end workflow automation." }
      ]
    }
  ];

  return (
    <section id="experience" className="relative overflow-hidden bg-secondary/40">
      <div className="container mx-auto">
        <h2 className="mb-12">
          <span className="text-retro-cyan">05.</span> Experience
        </h2>

        <div className="retro-container">
          <div className="absolute top-0 right-0 px-3 py-1 font-mono text-xs border-l border-b rounded-bl text-muted-foreground border-border">
            career.js
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-40 flex md:flex-col overflow-x-auto md:overflow-visible scrollbar-none">
              {experiences.map((exp, index) => (
                <button
                  key={exp.company}
                  onClick={() => setActiveTab(index)}
                  className={`px-4 py-3 text-left min-w-[120px] font-mono text-sm md:border-l-2 border-b-2 md:border-b-0 transition-all ${
                    activeTab === index
                      ? "md:border-l-retro-green border-b-retro-green text-retro-green bg-retro-green/5"
                      : "md:border-l-border border-b-border text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  {exp.company}
                </button>
              ))}
            </div>

            <div className="flex-1" key={activeTab}>
              <div className="animate-slide-up">
                <h3 className="text-xl font-mono mb-1">
                  <span className="text-retro-purple">{experiences[activeTab].role}</span>
                  {' @ '}
                  <span className="text-retro-green">{experiences[activeTab].company}</span>
                </h3>

                <div className="font-mono text-muted-foreground text-sm mb-4">
                  {experiences[activeTab].period}
                </div>

                {experiences[activeTab].highlights && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {experiences[activeTab].highlights!.map((highlight) => (
                      <span
                        key={highlight}
                        className="font-mono text-xs border border-retro-green/40 text-retro-green rounded px-2 py-0.5 bg-retro-green/5"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>
                )}

                <ul className="space-y-4">
                  {experiences[activeTab].description.map((item, i) => (
                    <li key={i} className="flex gap-2 text-sm md:text-base">
                      <span className="text-retro-green font-mono mt-1">{'>'}</span>
                      <span>{renderBullet(item)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

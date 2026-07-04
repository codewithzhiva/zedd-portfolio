import { useCountUp } from "@/hooks/use-count-up";
import { useInView } from "@/hooks/use-in-view";

interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  sublabel: string;
  color: string;
}

const stats: Stat[] = [
  {
    value: 370,
    prefix: "$",
    suffix: "K",
    label: "annualised AWS savings",
    sublabel: "self-originated cost optimisation",
    color: "text-retro-green"
  },
  {
    value: 143,
    label: "PRs merged",
    sublabel: "80% landed within 24 hours",
    color: "text-retro-cyan"
  },
  {
    value: 87,
    label: "PRs reviewed",
    sublabel: "across 30 repositories",
    color: "text-retro-purple"
  },
  {
    value: 59,
    label: "stories delivered",
    sublabel: "across 6 major initiatives",
    color: "text-retro-yellow"
  }
];

const logLines = [
  "84.6% PR merge rate — 80% of merged PRs landed within 24 hours",
  "mass-export platform integration shipped end-to-end in 4 days (AI-augmented workflow)",
  "3 peer-recognition awards from engineers across 3 teams",
  'rated "Exceeds Expectations" — impact beyond SWE II scope'
];

const StatCard = ({ stat, start }: { stat: Stat; start: boolean }) => {
  const count = useCountUp(stat.value, { start });

  return (
    <div className="retro-card p-3 md:p-5 pixel-corners text-center">
      <div className={`font-mono text-2xl md:text-5xl font-semibold ${stat.color}`}>
        {stat.prefix}
        {count}
        {stat.suffix}
      </div>
      <div className="font-mono text-xs md:text-sm leading-tight mt-2">{stat.label}</div>
      <div className="font-mono text-[10px] md:text-xs text-muted-foreground leading-tight mt-1">{stat.sublabel}</div>
    </div>
  );
};

export const Impact = () => {
  const [ref, inView] = useInView<HTMLDivElement>();

  return (
    <section id="impact" className="relative overflow-hidden bg-secondary/40">
      <div className="container mx-auto">
        <h2 className="mb-12">
          <span className="text-retro-cyan">02.</span> Impact
        </h2>

        <div className="retro-container" ref={ref}>
          <div className="absolute top-0 right-0 px-3 py-1 font-mono text-xs border-l border-b rounded-bl text-muted-foreground border-border">
            impact.sh
          </div>

          <div className="font-mono text-sm mb-8 terminal-text">
            $ stats --fy26<span className="animate-cursor-blink">▊</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8">
            {stats.map((stat) => (
              <StatCard key={stat.label} stat={stat} start={inView} />
            ))}
          </div>

          <ul className="space-y-3">
            {logLines.map((line, i) => (
              <li
                key={i}
                className="flex gap-2 font-mono text-sm animate-slide-up"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <span className="text-retro-green mt-0.5">{">"}</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="font-mono text-xs text-muted-foreground mt-8">
            $ echo $? → 0
          </div>
        </div>
      </div>
    </section>
  );
};

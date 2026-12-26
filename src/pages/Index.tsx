import { Hero } from "../components/Hero";
import { Start } from "../components/Start";
import { Work } from "../components/Work";
import { EMAIL, GITHUB, NEXT, PROMISES, STEPS } from "../content";

const Index = () => (
  <>
    <a className="skip" href="#top">Skip to content</a>
    <main>
    <Hero />
    <section id="agencies" className="sec wrap paper">
      <h2>Your client never needs to know I exist</h2>
      <div className="promises">{PROMISES.map((p) => <div key={p.title}><h3>{p.title}</h3><p>{p.text}</p></div>)}</div>
      <ol className="steps">{STEPS.map((s) => <li key={s.title}><b>{s.title}</b><p>{s.text}</p></li>)}</ol>
    </section>
    <Work />
    <section id="next" className="next">
      <img src="/portrait.jpg" width="800" height="1200" loading="lazy" alt="Pixel-art portrait of Shiva from behind, leaning on a green railing and looking out over misty hills" />
      <div>
        <h2>Where I'm headed</h2>
        <p className="lead">I'm Shiva. I'm building a one-person studio where AI does the repetitive part and I answer for every line that ships.</p>
        <dl>{NEXT.map((n) => <div key={n.when}><dt>{n.when}</dt><dd>{n.text}</dd></div>)}</dl>
      </div>
    </section>
    <Start />
    </main>
    <footer className="wrap">
      <span>Shiva Roopan, Bengaluru</span>
      <nav aria-label="Footer"><a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a><a href={`mailto:${EMAIL}`}>{EMAIL}</a></nav>
      <small>Tern House and Rook Lane Coffee are fictional clients.</small>
    </footer>
  </>
);

export default Index;

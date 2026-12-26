import { useState, type FormEvent } from "react";
import { EMAIL, FAQ, SERVICES } from "../content";

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT as string | undefined;
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

type Status = "idle" | "sending" | "sent" | "drafted" | "failed";

/** Price estimator, FAQ and inquiry form. The chosen scope travels with the inquiry. */
export function Start() {
  const [picked, setPicked] = useState<string[]>(["site"]);
  const [status, setStatus] = useState<Status>("idle");
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const scope = SERVICES.filter((s) => picked.includes(s.id));
  const total = scope.reduce((sum, s) => sum + (s.price ?? 0), 0);
  const days = scope.reduce((sum, s) => sum + s.days, 0);
  const quoted = scope.some((s) => s.price === null);
  const price = total ? `${usd(total)}${quoted ? " + quote" : ""}` : quoted ? "Custom quote" : "$0";
  const toggle = (id: string) => setPicked((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    if (data.get("_gotcha")) return; // bots fill hidden fields
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const fields = {
      name: get("name"), email: get("email"), kind: get("kind"),
      scope: scope.map((s) => s.name).join(", ") || "Not chosen", estimate: price,
      link: get("link") || "None", message: get("message"),
    };
    const text = `${fields.message}\n\nType: ${fields.kind}\nScope: ${fields.scope}\nEstimate shown: ${fields.estimate}\nDesign link: ${fields.link}\n\n${fields.name}\n${fields.email}`;
    setDraft(text);
    setCopied(false);

    if (!ENDPOINT) {
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${fields.kind}: ${fields.name}`)}&body=${encodeURIComponent(text)}`;
      setStatus("drafted");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(fields), signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("failed");
    }
  }

  const copy = async () => {
    try { await navigator.clipboard.writeText(draft); setCopied(true); } catch { setCopied(false); }
  };

  return (
    <>
      <section id="prices" className="sec wrap">
        <div className="split">
          <div className="total">
            <h2>What it starts at</h2>
            <p className="sum" aria-live="polite">{price}</p>
            <p>{days ? `About ${days} working days, with two rounds of changes.` : quoted ? "Tell me about it and I'll reply with a scope and price." : "Choose what you need to see a starting price."}</p>
            <a className="btn dark" href="#start">Send me this scope</a>
          </div>
          <fieldset className="services">
            <legend className="sr">Services</legend>
            {SERVICES.map((s) => (
              <label key={s.id}>
                <input type="checkbox" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} />
                <b>{s.name}</b><b>{s.price ? usd(s.price) : "Quote"}</b>
                <span>{s.gets}{s.not && <small>Not included: {s.not}</small>}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </section>

      <section id="questions" className="sec wrap paper">
        <div className="split">
          <h2>Before you ask</h2>
          <div className="faq">{FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
        </div>
      </section>

      <section id="start" className="sec wrap">
        <div className="split">
          <div>
            <h2>Send one section. Judge me on that.</h2>
            <p className="lead">Or send the whole project. Either way, it comes straight to me.</p>
            <p className="lead"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          </div>
          <form onSubmit={submit}>
            <fieldset className="kinds">
              <legend>What would you like to do?</legend>
              <label><input type="radio" name="kind" value="Try a build" defaultChecked /><span>Try a build</span></label>
              <label><input type="radio" name="kind" value="Start a project" /><span>Start a project</span></label>
            </fieldset>
            <div className="pair">
              <label>Your name<input id="f-name" name="name" required maxLength={80} autoComplete="name" /></label>
              <label>Email<input id="f-email" name="email" type="email" required maxLength={120} autoComplete="email" /></label>
            </div>
            <label>Link to your design, if you have one<input id="f-link" name="link" type="url" maxLength={300} placeholder="https://" /></label>
            <label>What do you need, and by when?<textarea id="f-message" name="message" required rows={4} maxLength={3000} /></label>
            <input className="trap" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <p className="scope">{scope.length ? <>Scope from above: <b>{scope.map((s) => s.name).join(", ")}</b>, {price}</> : "No scope chosen yet. That's fine, just describe it."}</p>
            <button className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending" : ENDPOINT ? "Send it" : "Write the email"}</button>
            <div role="status" className="status">
              {status === "sent" && <p>Got it. I'll reply to the email address you gave.</p>}
              {status === "drafted" && <p>Your email app should open with everything filled in. Nothing is sent until you press send there.</p>}
              {status === "failed" && <p>That didn't send. Your message is safe: copy it and email it to {EMAIL}.</p>}
              {(status === "drafted" || status === "failed") && <button type="button" className="copy" onClick={copy}>{copied ? "Copied" : "Copy the message instead"}</button>}
            </div>
          </form>
        </div>
      </section>
    </>
  );
}

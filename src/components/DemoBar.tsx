import type { ReactNode } from "react";
import "./demo-bar.css";

/** Sits on top of every demo so nobody mistakes concept work for a real client. */
export const DemoBar = ({ children }: { children: ReactNode }) => (
  <aside className="demo-bar" aria-label="About this demo">
    <p><b>Concept work.</b> {children}</p>
    <a href="/#work">Back to Shiva Roopan</a>
  </aside>
);

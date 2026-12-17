import { ArrowRight } from "lucide-react";
import handshakePhoto from "./assets/welcome-handshake.jpg";
import "./Welcome.css";

const CURRENT_YEAR = new Date().getFullYear();

export default function Welcome({ onContinue }) {
  return (
    <main className="hl-welcome">
      <section className="hl-welcome-left">
        <header className="hl-welcome-header">
          <a className="hl-brand" href="#home" aria-label="HIRELOOM home">
            <span className="hl-brand-mark">H</span>
            <span className="hl-brand-name">HIRELOOM</span>
          </a>
          <span className="hl-header-tag">Talent Acquisition</span>
        </header>

        <div className="hl-welcome-body">
          <div className="hl-welcome-copy">
            <div className="hl-kicker">
              <span className="hl-kicker-dot" aria-hidden="true" />
              <span>Candidate Management Workspace</span>
            </div>

            <h1>Better hiring begins with better decisions.</h1>

            <p className="hl-lead">
              One intelligent workspace to discover talent, manage applications
              and move every hiring decision forward with clarity.
            </p>

            <div className="hl-welcome-actions">
              <button
                className="hl-continue"
                onClick={onContinue}
                type="button"
              >
                <span>Enter Workspace</span>
                <ArrowRight size={15} className="hl-continue-arrow" aria-hidden="true" />
              </button>
              <span className="hl-welcome-motto">
                Designed for clarity. Built for confident hiring.
              </span>
            </div>
          </div>

          <div className="hl-pillars" aria-label="Workspace capabilities">
            <div className="hl-pillar">
              <strong>Structured Search</strong>
              <span>Combine job, stage, salary and date rules with precision.</span>
            </div>
            <div className="hl-pillar">
              <strong>Pipeline Visibility</strong>
              <span>Track active candidate stages across every open role.</span>
            </div>
            <div className="hl-pillar">
              <strong>Direct Actions</strong>
              <span>Edit stages, review profiles and update batches inline.</span>
            </div>
          </div>
        </div>

        <footer className="hl-welcome-footer">
          <span>© {CURRENT_YEAR} HIRELOOM</span>
          <span>Enterprise Recruitment Suite</span>
        </footer>
      </section>

      <aside className="hl-welcome-right">
        <div className="hl-photo-card">
          <div className="hl-photo-frame">
            <img
              src={handshakePhoto}
              alt="Two professionals shaking hands in a sunlit modern office environment"
              className="hl-welcome-photo-img"
            />
          </div>
          <div className="hl-photo-caption">
            <div className="hl-caption-top">
              <span className="hl-caption-label">Recruitment Partnership</span>
              <span className="hl-caption-badge">Workspace Ready</span>
            </div>
            <p>Coordinated workflows for hiring teams and candidates.</p>
            <div className="hl-caption-meta" aria-hidden="true">
              <span>Filter Builder</span>
              <span>Data Table</span>
              <span>Inline Stage Control</span>
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}

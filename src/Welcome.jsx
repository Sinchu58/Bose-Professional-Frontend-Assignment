import "./Welcome.css";

export default function Welcome({ onContinue }) {
  return (
    <main className="hl-welcome">
      <div className="hl-welcome-photo" aria-hidden="true" />
      <div className="hl-welcome-shade" aria-hidden="true" />

      <header className="hl-welcome-header">
        <a className="hl-brand" href="#home" aria-label="HireLoom home">
          <span className="hl-brand-mark">H</span>
          <span>HireLoom</span>
        </a>
        <span className="hl-header-caption">
          CANDIDATE MANAGEMENT WORKSPACE
        </span>
      </header>

      <section className="hl-welcome-main">
        <div className="hl-welcome-copy">
          <span className="hl-eyebrow">
            <i /> A CLEARER WAY TO HIRE
          </span>

          <h1>
            Find the right talent.
            <br />
            <em>Build the right future.</em>
          </h1>

          <p>
            Bring every application, candidate and hiring decision into one
            organised workspace. Spend less time managing details and more
            time connecting with the people who move your team forward.
          </p>

          <button
            className="hl-continue"
            onClick={onContinue}
            type="button"
          >
            Continue to HireLoom
            <span aria-hidden="true">→</span>
          </button>

          <div className="hl-welcome-note">
            <span className="hl-note-line" />
            A thoughtful workspace for better hiring decisions.
          </div>
        </div>
      </section>

      <footer className="hl-welcome-footer">
        <span>© {new Date().getFullYear()} HireLoom</span>
        <span>Thoughtful hiring. Better connections.</span>
      </footer>
    </main>
  );
}
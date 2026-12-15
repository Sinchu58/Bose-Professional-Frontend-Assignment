
import "./Welcome.css";

function Welcome({ onContinue }) {
  return (
    <main className="welcome-page">
      <div className="welcome-background-shape shape-one"></div>
      <div className="welcome-background-shape shape-two"></div>

      <section className="welcome-container">
        <header className="welcome-header">
          <div className="welcome-brand">
            <div className="welcome-logo" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>

            <span className="welcome-brand-name">HireLoom</span>
          </div>

          <span className="welcome-header-note">
            Candidate Management
          </span>
        </header>

        <div className="welcome-main">
          <div className="welcome-content">
            <div className="welcome-eyebrow">
              <span className="welcome-eyebrow-dot"></span>
              YOUR RECRUITMENT WORKSPACE
            </div>

            <h1>
              Make every
              <br />
              <span>candidate count.</span>
            </h1>

            <p className="welcome-description">
              Discover talent, organize applications, and manage every
              stage of your recruitment process — all in one place.
            </p>

            <div className="welcome-highlight">
              <div className="welcome-highlight-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z" />
                </svg>
              </div>

              <div>
                <h2>Everything in one place</h2>
                <p>
                  Find the right people, review candidate profiles,
                  and keep applications moving forward.
                </p>
              </div>
            </div>

            <button
              className="welcome-continue-button"
              type="button"
              onClick={onContinue}
            >
              Continue to Candidate Management
              <span aria-hidden="true">→</span>
            </button>

            <p className="welcome-small-note">
              Your next great hire starts here.
            </p>
          </div>

          <div className="welcome-visual" aria-hidden="true">
            <div className="welcome-visual-glow"></div>

            <div className="welcome-visual-card">
              <div className="welcome-visual-card-top">
                <div>
                  <span className="welcome-visual-overline">
                    CANDIDATE OVERVIEW
                  </span>
                  <h3>People matter.</h3>
                </div>

                <div className="welcome-visual-symbol">✦</div>
              </div>

              <div className="welcome-people">
                <div className="welcome-person person-one">AM</div>
                <div className="welcome-person person-two">RK</div>
                <div className="welcome-person person-three">SJ</div>
                <div className="welcome-person person-four">+</div>
              </div>

              <div className="welcome-visual-divider"></div>

              <div className="welcome-visual-row">
                <div className="welcome-visual-row-icon">✓</div>
                <div>
                  <strong>Discover potential</strong>
                  <span>Explore candidate profiles</span>
                </div>
              </div>

              <div className="welcome-visual-row">
                <div className="welcome-visual-row-icon">↗</div>
                <div>
                  <strong>Track progress</strong>
                  <span>Keep every application moving</span>
                </div>
              </div>

              <div className="welcome-visual-row">
                <div className="welcome-visual-row-icon">◎</div>
                <div>
                  <strong>Make informed decisions</strong>
                  <span>Manage each hiring stage</span>
                </div>
              </div>
            </div>

            <div className="welcome-floating-note">
              <span className="welcome-floating-check">✓</span>
              <span>Better organized hiring</span>
            </div>
          </div>
        </div>

        <footer className="welcome-footer">
          <span>HireLoom</span>
          <span>Thoughtful hiring. Better connections.</span>
        </footer>
      </section>
    </main>
  );
}

export default Welcome;

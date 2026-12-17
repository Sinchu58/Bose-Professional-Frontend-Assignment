import {
  BriefcaseBusiness,
  CalendarDays,
  Filter,
  LayoutDashboard,
  Table2,
  Users,
  X,
} from "lucide-react";

export default function Sidebar({
  activePage,
  onNavigate,
  totalCandidates,
  filteredCount,
  appliedFilterCount,
  scheduledCount,
  mobileOpen,
  onCloseMobile,
}) {
  const go = (target) => {
    onNavigate(target);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`sidebar ${mobileOpen ? "is-open" : ""}`}
        aria-label="Primary workspace navigation"
      >
        <div className="sidebar-top-row">
          <button
            type="button"
            className="brand brand-button"
            onClick={() => go("dashboard")}
          >
            <span className="brand-mark">H</span>
            <span>HIRELOOM</span>
          </button>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-sections">
          <div className="side-section">
            <p className="side-label">Overview</p>
            <nav className="side-nav" aria-label="Overview navigation">
              <button
                type="button"
                className={`nav-link ${activePage === "dashboard" ? "active" : ""}`}
                onClick={() => go("dashboard")}
              >
                <LayoutDashboard size={16} strokeWidth={1.8} />
                <span>Dashboard</span>
              </button>
            </nav>
          </div>

          <div className="side-section">
            <p className="side-label">Candidates</p>
            <nav className="side-nav" aria-label="Candidates navigation">
              <button
                type="button"
                className={`nav-link ${
                  activePage === "filter" || activePage === "table" ? "is-parent-active" : ""
                }`}
                onClick={() => go("table")}
              >
                <Users size={16} strokeWidth={1.8} />
                <span>Candidates</span>
                <span className="nav-badge">
                  {totalCandidates.toLocaleString("en-IN")}
                </span>
              </button>

              <button
                type="button"
                className={`nav-link nav-sublink ${activePage === "filter" ? "active" : ""}`}
                onClick={() => go("filter")}
              >
                <Filter size={15} strokeWidth={1.8} />
                <span>Filter View</span>
                {appliedFilterCount > 0 && (
                  <span className={`nav-badge ${activePage === "filter" ? "accent" : ""}`}>
                    {appliedFilterCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                className={`nav-link nav-sublink ${activePage === "table" ? "active" : ""}`}
                onClick={() => go("table")}
              >
                <Table2 size={15} strokeWidth={1.8} />
                <span>Data Table View</span>
                <span className={`nav-badge ${activePage === "table" ? "accent" : ""}`}>
                  {filteredCount.toLocaleString("en-IN")}
                </span>
              </button>
            </nav>
          </div>

          <div className="side-section">
            <p className="side-label">Operations</p>
            <nav className="side-nav" aria-label="Recruitment operations navigation">
              <button
                type="button"
                className={`nav-link ${activePage === "recruitment" ? "active" : ""}`}
                onClick={() => go("recruitment")}
              >
                <BriefcaseBusiness size={16} strokeWidth={1.8} />
                <span>Recruitment Pipeline</span>
              </button>

              <button
                type="button"
                className={`nav-link ${activePage === "schedule" ? "active" : ""}`}
                onClick={() => go("schedule")}
              >
                <CalendarDays size={16} strokeWidth={1.8} />
                <span>Interview Schedule</span>
                {scheduledCount > 0 && (
                  <span className={`nav-badge ${activePage === "schedule" ? "accent" : ""}`}>
                    {scheduledCount}
                  </span>
                )}
              </button>
            </nav>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-avatar">HR</div>
          <div className="sidebar-profile-meta">
            <strong>Hiring Lead</strong>
            <span>Talent Operations</span>
          </div>
        </div>
      </aside>
    </>
  );
}

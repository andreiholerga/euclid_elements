import { type ReactNode } from 'react';

/**
 * Props for {@link AppShell}, implementing an airy Master/Detail viewport layout:
 * lightweight top header, balanced Master navigator sidebar on the left, wide Detail
 * proof workspace on the right, and an optional calm bottom status bar.
 */
export interface AppShellProps {
  readonly headerTitle: string;
  readonly headerSubtitle?: string;
  readonly headerActions?: ReactNode;
  readonly masterSubHeader: ReactNode;
  readonly masterContent: ReactNode;
  readonly masterSubFooter?: ReactNode;
  readonly detailContent: ReactNode;
  readonly footerLeft?: ReactNode;
  readonly footerRight?: ReactNode;
}

/**
 * Layer 3 — Master/Detail Viewport Shell.
 * Keeps top/bottom chrome minimal while providing independent scrolling for the
 * Master navigator sidebar and the Detail proof workspace.
 */
export function AppShell({
  headerTitle,
  headerSubtitle,
  headerActions,
  masterSubHeader,
  masterContent,
  masterSubFooter,
  detailContent,
  footerLeft,
  footerRight,
}: AppShellProps) {
  const hasFooter = Boolean(footerLeft || footerRight);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-brand">
          <span className="app-header-mark" aria-hidden="true">
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
              <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.4" opacity="0.55" />
              <polygon
                points="10,3.2 16,14.2 4,14.2"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="app-header-titles">
            <h1 className="app-header-title">{headerTitle}</h1>
            {headerSubtitle ? (
              <span className="app-header-subtitle">{headerSubtitle}</span>
            ) : null}
          </div>
        </div>
        {headerActions ? <div className="app-header-actions">{headerActions}</div> : null}
      </header>

      <main className="app-workspace">
        <aside className="master-column" aria-label="Book I Navigator">
          <div className="master-subheader">{masterSubHeader}</div>
          <div className="master-scroll">{masterContent}</div>
          {masterSubFooter ? <div className="master-subfooter">{masterSubFooter}</div> : null}
        </aside>

        <section className="detail-column" aria-label="Proof Detail Workspace">
          <div className="detail-scroll">{detailContent}</div>
        </section>
      </main>

      {hasFooter ? (
        <footer className="app-footer">
          <div className="app-footer-left">{footerLeft}</div>
          {footerRight ? <div className="app-footer-right">{footerRight}</div> : null}
        </footer>
      ) : null}
    </div>
  );
}

import { type ReactNode } from 'react';

/**
 * Props for {@link AppShell}, implementing the fixed-chrome Master/Detail layout wireframe:
 * fixed main header at top, fixed main footer at bottom, scrollable master column with
 * sticky sub-header/sub-footer on the left, and scrollable detail column on the right.
 */
export interface AppShellProps {
  readonly headerTitle: string;
  readonly headerSubtitle?: string;
  readonly headerActions?: ReactNode;
  readonly masterSubHeader: ReactNode;
  readonly masterContent: ReactNode;
  readonly masterSubFooter: ReactNode;
  readonly detailContent: ReactNode;
  readonly footerLeft: ReactNode;
  readonly footerRight?: ReactNode;
}

/**
 * Layer 3 — Master/Detail Viewport Shell.
 * Keeps the main header and main footer fixed to the viewport edges while allowing
 * independent scrolling in the Master tree column and Detail proof workspace.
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
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-brand">
          <h1 className="app-header-title">{headerTitle}</h1>
          {headerSubtitle ? (
            <span className="app-header-subtitle">{headerSubtitle}</span>
          ) : null}
        </div>
        {headerActions ? <div className="app-header-actions">{headerActions}</div> : null}
      </header>

      <main className="app-workspace">
        <aside className="master-column" aria-label="Book I Dependency Master Pane">
          <div className="master-subheader">{masterSubHeader}</div>
          <div className="master-scroll">{masterContent}</div>
          <div className="master-subfooter">{masterSubFooter}</div>
        </aside>

        <section className="detail-column" aria-label="Proof Detail Workspace">
          <div className="detail-scroll">{detailContent}</div>
        </section>
      </main>

      <footer className="app-footer">
        <div>{footerLeft}</div>
        {footerRight ? <div>{footerRight}</div> : null}
      </footer>
    </div>
  );
}

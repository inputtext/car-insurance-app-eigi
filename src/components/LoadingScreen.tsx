export function LoadingScreen() {
  return (
    <main className="app-loading" role="status" aria-live="polite" aria-label="Loading Eigi Motor">
      <div className="app-loading__content">
        <div className="app-loading__brand">
          <span className="app-loading__symbol" aria-hidden="true">◉</span>
          <span>eigi motor</span>
        </div>
        <span className="app-loading__orbit" aria-hidden="true"><i /></span>
        <div className="app-loading__copy">
          <strong>Preparing your workspace</strong>
          <span>Getting the experience ready</span>
        </div>
        <span className="app-loading__bar" aria-hidden="true"><i /></span>
      </div>
    </main>
  );
}

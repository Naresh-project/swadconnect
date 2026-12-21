export function SignedOut({ label, onSignIn }: { label: string; onSignIn: () => void }) {
  return (
    <div className="card" style={{ maxWidth: 420, margin: '12vh auto', textAlign: 'center' }}>
      <div className="brand">
        Swad<b>Connect</b>
      </div>
      <h1 style={{ marginTop: 18 }}>You are signed out</h1>
      <button className="btn" onClick={onSignIn}>
        {label}
      </button>
    </div>
  );
}

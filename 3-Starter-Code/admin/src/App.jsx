import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { auth, db } from './firebase';
import DriverReview from './DriverReview';

// Admins sign in with email and password (turn on Email/Password in Firebase Auth).
// Access is decided by users/{uid}.role == "admin", the same check the Security Rules use.
export default function App() {
  const [user, setUser] = useState(undefined);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => onAuthStateChanged(auth, async u => {
    setUser(u);
    if (u) {
      const snap = await getDoc(doc(db, 'users', u.uid));
      setIsAdmin(snap.exists() && snap.data().role === 'admin');
    }
  }), []);

  if (user === undefined) return <p className="pad">Loading…</p>;
  if (!user) return <Login />;
  if (!isAdmin) {
    return (
      <div className="pad">
        <p>This account is not an admin.</p>
        <button onClick={() => signOut(auth)}>Sign out</button>
      </div>
    );
  }
  return <PendingDrivers />;
}

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch { setError('Wrong email or password.'); }
  }

  return (
    <form className="login" onSubmit={submit}>
      <h1>Mehfooz Rah Admin</h1>
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button type="submit">Sign in</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

// UC-02 step 1: the live list of pending drivers, oldest first.
function PendingDrivers() {
  const [drivers, setDrivers] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'drivers'), where('status', '==', 'pending'), orderBy('submittedAt'));
    return onSnapshot(q, s => setDrivers(s.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, []);

  return (
    <div className="layout">
      <header>
        <strong>Mehfooz Rah Admin</strong>
        <button onClick={() => signOut(auth)}>Sign out</button>
      </header>
      <aside>
        <h2>Pending drivers ({drivers.length})</h2>
        {drivers.length === 0 && <p className="muted">Nothing to review.</p>}
        {drivers.map(d => (
          <button key={d.id} className={`item ${selected === d.id ? 'active' : ''}`} onClick={() => setSelected(d.id)}>
            {d.vehicle?.plate || d.id}
            <span className="muted"> · {d.vehicle?.make}</span>
          </button>
        ))}
      </aside>
      <main>
        {selected
          ? <DriverReview key={selected} driverId={selected} onDone={() => setSelected(null)} />
          : <p className="muted">Select a driver to review their documents.</p>}
      </main>
    </div>
  );
}

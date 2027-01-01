import React, { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref } from 'firebase/storage';
import { db, storage } from './firebase';

const LABELS = {
  cnic: 'CNIC',
  licence: 'Driving licence',
  registration: 'Vehicle registration',
  policeCertificate: 'Police character certificate',
};

// UC-02 steps 2–4: view the four documents, then approve or reject with a reason.
export default function DriverReview({ driverId, onDone }) {
  const [driver, setDriver] = useState(null);
  const [user, setUser] = useState(null);
  const [urls, setUrls] = useState({});
  const [reason, setReason] = useState('');

  useEffect(() => {
    (async () => {
      const d = (await getDoc(doc(db, 'drivers', driverId))).data();
      const u = (await getDoc(doc(db, 'users', driverId))).data();
      setDriver(d);
      setUser(u);
      const entries = await Promise.all(
        Object.entries(d.docs || {}).map(async ([k, path]) => [k, await getDownloadURL(ref(storage, path))]),
      );
      setUrls(Object.fromEntries(entries));
    })();
  }, [driverId]);

  async function decide(status) {
    if (status === 'rejected' && !reason.trim()) { alert('Give a reason so the driver can fix it.'); return; }
    await updateDoc(doc(db, 'drivers', driverId), {
      status,
      rejectReason: status === 'rejected' ? reason.trim() : null,
      reviewedAt: serverTimestamp(),
    });
    // Push notification to the driver is sent by a Cloud Function on status change (Increment 2, next step).
    onDone();
  }

  if (!driver || !user) return <p>Loading…</p>;

  return (
    <div>
      <h2>{user.name}</h2>
      <p className="muted">
        {user.phone} · {user.gender} · {driver.vehicle.make} ({driver.vehicle.plate}) · {driver.seatsTotal} seats ·
        {' '}{driver.timing.start}–{driver.timing.end} · {driver.days.join(', ')}
      </p>

      <div className="docs">
        {Object.keys(LABELS).map(k => (
          <figure key={k}>
            {urls[k]
              ? <a href={urls[k]} target="_blank" rel="noreferrer"><img src={urls[k]} alt={LABELS[k]} /></a>
              : <div className="missing">Missing</div>}
            <figcaption>{LABELS[k]}</figcaption>
          </figure>
        ))}
      </div>

      <p>Check that the name, CNIC number and photo match across all documents.</p>
      <div className="actions">
        <button className="approve" onClick={() => decide('approved')}>Approve</button>
        <input placeholder="Reason for rejection" value={reason} onChange={e => setReason(e.target.value)} />
        <button className="reject" onClick={() => decide('rejected')}>Reject</button>
      </div>
    </div>
  );
}

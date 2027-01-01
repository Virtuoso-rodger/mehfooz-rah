'use strict';

const ROUTES = [
  ['Hayatabad Phase 3', 'University of Peshawar', '07:30', '14:00', 8500, 'Student'],
  ['University Town', 'City School, Warsak Road', '07:15', '13:30', 7500, 'School child'],
  ['Gulbahar', 'Office in Saddar', '08:30', '17:00', 8000, 'Working women and offices'],
  ['G-11, Islamabad', 'NUST H-12, Islamabad', '08:00', '16:30', 11000, 'Student'],
];
const DOCS = ['CNIC', 'Driving licence', 'Vehicle registration', 'Police character certificate'];
const PH = [
  'Driver is on the way',
  'At pickup geofence',
  'On the way to drop-off',
  'At drop-off geofence',
  'Trip completed',
];
const FACE = [
  ['Look at the camera', 'Keep your face inside the oval, in good light.'],
  ['Blink twice', 'This checks a real person is in front of the camera.'],
  ['Turn your head left', 'Slowly, then back to the centre.'],
  ['Face matched', '96% match with your CNIC photo. Only a face code is stored, not the photo.'],
];

const fresh = () => ({
  rlog: 0,
  rg: 'female',
  tab: 'Plan',
  route: 0,
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  pink: false,
  search: false,
  view: null,
  drv: null,
  phase: 0,
  pos: 0,
  stars: 0,
  live: true,
  dlog: 0,
  who: 'Sadia',
  dtab: 'Status',
  sstep: 0,
  up: 0,
  status: 'new',
  reason: '',
  face: 0,
  noshow: false,
  atab: 'Overview',
  sel: 'Sadia Noor',
  q: { 'Kamran Yousaf': 'pending', 'Nadia Hussain': 'pending' },
  strikes: {
    'Imran Ali': 2,
    'Ayesha Khan': 0,
    'Bilal Shah': 1,
    'Sadia Noor': 0,
    'Sana Ahmed': 0,
    'Ahmed Khan': 0,
  },
  acct: {},
  cases: [{ who: 'Imran Ali', by: 'Hina Gul', t: 'Arrived 25 minutes late', open: true }],
});
const h = window.claude?.hot;
let S = Object.assign(fresh(), h?.data || {});
h?.snapshot?.(() => S);

// ===== HELPERS: esc = make text safe, B = button, T = tag, C = card, L = label/value row, rs = rupees =====
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const B = (a, t, c = '', x = '') => `<button data-a="${a}" class="${c}" ${x}>${t}</button>`;
const T = (t, c = 'ok') => `<span class="tag ${c}">${t}</span>`;
const C = (x, c = '') => `<div class="card col ${c}">${x}</div>`;
const L = (a, b) => `<div class="row"><span class="m">${a}</span><b>${b}</b></div>`;
const rs = (n) => 'Rs ' + n.toLocaleString('en-US');
const rname = () => (S.rg == 'female' ? 'Sana Ahmed' : 'Ahmed Khan');
const ini = (n) =>
  n
    .split(' ')
    .map((w) => w[0])
    .join('');
const back = (a) =>
  `<button data-a="${a}" class="ghost" aria-label="Back" style="align-self:flex-start;padding:4px 0">← Back</button>`;
const ladder = (n) =>
  n >= 5
    ? T('Banned', 'bd')
    : n >= 3
      ? T('Suspended 7 days', 'bd')
      : n
        ? T(n + ' strike' + (n > 1 ? 's' : '') + ', warned', 'wn')
        : T('Good standing');

const drivers = () =>
  [
    {
      n: 'Ayesha Khan',
      f: 1,
      car: 'Suzuki Cultus, white',
      plate: 'PSH-2471',
      km: 0.8,
      seats: 2,
      r: 4.9,
      hrs: '07:00–14:00',
    },
    {
      n: 'Imran Ali',
      f: 0,
      car: 'Suzuki Bolan, silver',
      plate: 'PSH-1188',
      km: 1.2,
      seats: 3,
      r: 4.6,
      hrs: '07:00–15:00',
    },
    {
      n: 'Bilal Shah',
      f: 0,
      car: 'Toyota Corolla, grey',
      plate: 'PSH-9054',
      km: 2.4,
      seats: 1,
      r: 4.8,
      hrs: '07:30–17:00',
    },
  ]
    .concat(
      S.status == 'verified'
        ? [
            {
              n: 'Sadia Noor',
              f: 1,
              car: 'Suzuki Alto, white',
              plate: 'PSH-6630',
              km: 1.0,
              seats: 3,
              r: 5.0,
              hrs: '07:00–14:00',
            },
          ]
        : [],
    )
    .filter((d) => !S.acct[d.n] && S.strikes[d.n] < 3)
    .sort((a, b) => a.km - b.km);

// ===== MAP drawing used in tracking and admin =====
const map = () =>
  `<svg class="map" viewBox="0 0 340 210" role="img" aria-label="Live route map"><g style="stroke:light-dark(#fbfaf7,#24354a)" stroke-width="11" fill="none"><path d="M0 60H340M0 160H340M80 0V210M250 0V210M0 210L200 0"/></g><path id="path" d="M20 190H80V160H180V60H310" stroke="#16736f" stroke-width="5" fill="none"/><circle cx="80" cy="170" r="28" fill="#16736f" fill-opacity=".12" stroke="#16736f" stroke-dasharray="5"/><circle cx="310" cy="60" r="22" fill="#c2185b" fill-opacity=".12" stroke="#c2185b" stroke-dasharray="5"/><g font-size="11" font-weight="600" fill="currentColor"><text x="40" y="205">Pickup geofence</text><text x="262" y="28">Drop-off</text></g><circle id="car" r="9" cx="20" cy="190" fill="#131b2a" stroke="#f2a33a" stroke-width="3"/></svg>`;

// ===== PHONE FRAME: screen + bottom tabs + face-check overlay =====
const phone = (body, tabs, cur, key) =>
  `<div class="phone"><div class="scr col">${body}</div>${tabs ? `<div class="tabs" role="tablist">${tabs.map((t) => B(key + ':' + t, t, cur == t ? 'on' : '', 'role="tab"')).join('')}</div>` : ''}${S.face ? faceOv() : ''}</div>`;

// ===== FACE CHECK overlay (4 steps) =====
const faceOv = () => {
  const f = FACE[S.face - 1];
  return `<div class="ov"><p style="color:#f2a33a;font-weight:700;font-size:13px">IDENTITY CHECK · ONE TIME</p><div class="face ${S.face == 4 ? 'ok' : ''}" aria-hidden="true">${S.face == 4 ? '✓' : S.face + ' / 3'}</div><h2>${f[0]}</h2><p style="color:#b8c2d3">${f[1]}</p>${B('face:' + (S.face + 1), S.face == 4 ? 'Done' : S.face == 1 ? 'Start' : 'Next', 'k', 'style="width:100%"')}<p class="s" style="color:#8b96aa">Simulated camera check</p></div>`;
};

// ===== LOGIN: phone number screen, then 6-digit OTP screen (rider and driver) =====
const login = (k, num, code, title, sub) => {
  const st = S[k];
  return st == 0
    ? `<div class="col" style="padding-top:70px;gap:16px"><span class="logo" style="width:56px;height:56px;border-radius:16px"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fbfaf7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/></svg></span><h1>${title}</h1><p class="m">${sub}</p><label for="${k}n">Mobile number</label><input id="${k}n" value="${num}" inputmode="tel">${B(k, 'Send code', 'p')}<p class="note">Prototype · sample data</p></div>`
    : `<div class="col" style="padding-top:40px;gap:16px">${back(k + 'back')}<h2>Enter the code</h2><p class="m">We sent a 6-digit code by SMS to ${num}.</p><div class="otp" aria-label="Code ${code.split('').join(' ')}">${code
        .split('')
        .map((d) => `<span>${d}</span>`)
        .join('')}</div><p class="m s">Resend code in 0:42</p>${B(k, 'Verify', 'p')}</div>`;
};

// ===== HOME PAGE =====
function home() {
  return `<div class="wrap col" style="gap:22px"><section class="hero"><div class="col" style="gap:14px"><h1>Monthly pick-and-drop with drivers who are verified</h1><p>Parents, students and working women book one verified driver for a fixed route every day. Pink Cab matches female riders with verified female drivers.</p><div class="row" style="justify-content:flex-start"><a href="#rider" style="text-decoration:none">${B('go:rider', 'Open rider app', 'k')}</a></div></div><div class="col" style="gap:10px">${[
    ['Documents checked by an admin', 'CNIC, licence, registration, police certificate'],
    ['Face matched to CNIC', 'One-time liveness check at sign-up'],
    ['Live trip tracking', 'Location every 5–10 s, geofenced pickup and drop-off'],
    ['Strikes and bans', 'Late, no-show or unsafe? Penalties tied to CNIC'],
  ]
    .map(
      (x) =>
        `<div style="background:#182033;border-radius:14px;padding:12px 14px"><b>${x[0]}</b><div style="color:#b8c2d3;font-size:14px">${x[1]}</div></div>`,
    )
    .join('')}</div></section>
<div class="apps">${[
    [
      'rider',
      'Rider and parent app',
      'Book a monthly route, turn on Pink Cab, track every trip, rate and complain.',
    ],
    [
      'driver',
      'Driver app',
      'Apply with documents, pass the face check, run routes and see strikes.',
    ],
    [
      'admin',
      'Admin portal',
      'Approve drivers, watch live trips, settle complaints with GPS evidence.',
    ],
  ]
    .map(
      (x) =>
        `<a href="#${x[0]}">${C(`<h2>${x[1]}</h2><p class="m">${x[2]}</p><span style="font-weight:700;color:var(--teal)">Open →</span>`)}</a>`,
    )
    .join('')}</div>
${C(`<h2>Try the full story in five steps</h2><div class="steps"><div><b>Driver applies</b><p class="m">Driver app → Sadia → vehicle and four documents → submit.</p></div><div><b>Admin approves</b><p class="m">Admin portal → Verification → check the list → approve.</p></div><div><b>Face check</b><p class="m">Driver app → start face check. Sadia is now verified.</p></div><div><b>Rider books</b><p class="m">Rider app → turn on Pink Cab → Sadia appears → accept.</p></div><div><b>Trip and penalties</b><p class="m">Track the trip live, rate it, complain; admin adds a strike.</p></div></div>`)}
<p class="m s">Final Year Project, BSCS-7B, IMSciences, by Daniyal Ahsan Yousafzai, Zahra Batool and Syed Abuzar. Supervisor: Dr. Bahar Ali. All names, numbers and places are sample data.</p></div>`;
}

// ===== RIDER APP: profile, Plan tab (Pink Cab switch, route, find drivers, driver details), Track tab (live map), Account tab =====
function rider() {
  if (S.rlog < 2)
    return login(
      'rlog',
      '0300 1234567',
      '482916',
      'Mehfooz Rah',
      'Safe monthly pick and drop with verified drivers.',
    );
  if (S.rlog == 2)
    return `<div class="col" style="padding-top:40px;gap:14px"><h2>Tell us about you</h2><label for="rnm" class="m">Full name, as on your CNIC</label><input id="rnm" value="${rname()}"><p class="m">Gender</p><div class="pill">${B('rg:female', 'Female', S.rg == 'female' ? 'p' : '', 'aria-pressed="' + (S.rg == 'female') + '"')}${B('rg:male', 'Male', S.rg == 'male' ? 'p' : '', 'aria-pressed="' + (S.rg == 'male') + '"')}</div><p class="m s">Pink Cab is offered to female riders.</p><div style="flex:1"></div><button data-a="rin" class="choice"><b>I need a ride</b><span>Book a monthly route for myself or my child</span></button><p class="m s">Drivers sign up in the driver app.</p></div>`;
  const r = ROUTES[S.route],
    d = drivers().find((x) => x.n == S.drv),
    me = rname();
  let x = `<div class="row"><div><h2>${me}</h2><span class="m s">${S.rg == 'female' ? 'Student' : 'Parent'} · ${r[0]}</span></div>${S.pink ? T('Pink Cab on', 'pk') : ''}</div>`;
  if (S.tab == 'Plan') {
    if (S.acct[me])
      return (
        x +
        C(
          `<b style="color:var(--bad)">Account ${S.acct[me].toLowerCase()}. Booking is blocked.</b>`,
        )
      );
    if (S.view) {
      const v = drivers().find((y) => y.n == S.view);
      if (!v) {
        S.view = null;
        return rider();
      }
      return (
        x +
        back('view:') +
        `<div class="row" style="justify-content:flex-start;gap:14px"><span class="av ${v.f ? 'f' : 'mm'}" style="width:64px;height:64px;font-size:22px">${ini(v.n)}</span><div><h2>${v.n}</h2><span class="m">★ ${v.r.toFixed(1)} · ${v.km} km from pickup</span></div></div>` +
        `<div class="banner col" style="background:var(--tealbg);color:var(--teal);gap:6px"><b>Verified by Mehfooz Rah</b>${[...DOCS.map((y) => y + ' checked by admin'), 'Face matched to CNIC'].map((y) => `<span class="s">✓ ${y}</span>`).join('')}</div>` +
        C(
          L('Vehicle', v.car) +
            L('Plate', v.plate) +
            L('Hours', v.hrs + ', Mon–Fri') +
            L('Free seats', v.seats) +
            L('Monthly fee', rs(r[4])) +
            L('Payment', 'Paid to driver directly'),
        ) +
        B(
          'accept:' + v.n,
          S.drv == v.n ? 'Accepted' : 'Accept ' + v.n.split(' ')[0] + ' for this route',
          'p',
        )
      );
    }
    x += `<div class="card col" style="gap:8px;${S.pink ? 'background:var(--pinkbg);border-color:var(--pink)' : ''}"><b>Ride type</b><div class="pill">${B('pinkset:0', 'Standard', S.pink ? '' : 'p', 'aria-pressed="' + !S.pink + '"')}${B('pinkset:1', 'Pink Cab', S.pink ? 'k' : '', 'aria-pressed="' + S.pink + '"' + (S.rg == 'female' ? '' : ' disabled'))}</div><span class="m s">${S.rg == 'female' ? (S.pink ? 'Pink Cab on: only verified female drivers are shown.' : 'Pink Cab shows verified female drivers only.') : 'Pink Cab is for female riders. Choose Female at sign-up to use it.'}</span></div>`;
    x += C(
      `<h3>Monthly route request</h3><label for="rt" class="m s">Route</label><select id="rt">${ROUTES.map((y, i) => `<option value="${i}" ${S.route == i ? 'selected' : ''}>${y[5]}: ${y[0]}</option>`).join('')}</select>${L('Pickup', r[0])}${L('Drop-off', r[1])}${L('Timing', r[2] + ' and ' + r[3])}<div class="days">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((y) => B('day:' + y, y, S.days.includes(y) ? 't' : '', 'aria-pressed="' + S.days.includes(y) + '"')).join('')}</div>`,
    );

    x += B('search', 'Find drivers', 'k', S.days.length ? '' : 'disabled');
    if (S.search) {
      const l = drivers().filter((y) => !S.pink || y.f);
      x +=
        `<b>${l.length} verified driver${l.length == 1 ? '' : 's'} near your pickup, nearest first</b>` +
        (l.length
          ? l
              .map(
                (y) =>
                  `<button data-a="view:${y.n}" class="card drv"><span class="av ${y.f ? 'f' : 'mm'}">${ini(y.n)}</span><span class="info"><b>${y.n}</b><span class="m s">${y.car}</span><br><span class="s" style="color:var(--teal);font-weight:700">✓ Verified · ★ ${y.r.toFixed(1)} · ${y.seats} seats free</span></span><b>${y.km} km</b></button>`,
              )
              .join('')
          : C(
              '<p class="m">No driver fits yet. Your request is saved and you will be notified.</p>',
            ));
    }
  } else if (S.tab == 'Track') {
    x += d
      ? map() +
        C(
          `<div class="row"><h3>${PH[S.phase]}</h3>${T(S.live ? 'Live · every 5–10 s' : 'Location paused', S.live ? 'ok' : 'wn')}</div><p class="m" id="eta"></p><div class="chips">${['On the way', 'Picked up', 'Dropped off'].map((y, i) => `<span class="${(i == 0 && S.phase >= 0) || (i == 1 && S.phase >= 2) || (i == 2 && S.phase >= 4) ? 'on' : ''}">${y}</span>`).join('')}</div>${L(d.n, d.plate)}<p class="m s">${d.car}</p>${S.phase < 4 ? B('go', S.phase >= 2 ? 'Confirm drop-off' : 'Confirm boarding', 't', S.phase == 1 || S.phase == 3 ? '' : 'disabled') : `<p>Rate your trip</p><div class="row">${[1, 2, 3, 4, 5].map((i) => B('star:' + i, i <= S.stars ? '★' : '☆', '', 'aria-label="' + i + ' stars"')).join('')}</div>${B('again', 'Start next trip')}`}`,
        )
      : C(
          `<h3>No trip yet</h3><p class="m">Accept a driver for your route first.</p>${B('tab:Plan', 'Plan a route', 'p')}`,
        );
  } else {
    x +=
      C(
        `<h3>My subscription</h3>${d ? L('Driver', d.n) + L('Route', r[0] + ' → ' + r[1]) + L('Days', S.days.join(', ')) + L('Monthly fee', rs(r[4])) + L('Payment', 'Paid to driver directly') : '<p class="m">No active plan.</p>'}`,
      ) +
      C(
        `<h3>My standing</h3>${ladder(S.strikes[me])}<p class="m s">3 strikes suspend an account; 5 ban its CNIC and phone.</p>`,
      ) +
      C(
        `<h3>Report a problem</h3><label for="ct" class="m s">Issue</label><select id="ct"><option>Late pickup</option><option>No-show</option><option>Unsafe driving</option><option>Behaviour</option></select>${B('complain', 'Send to admin', 'p', d ? '' : 'disabled')}`,
      ) +
      B('rlogout', 'Log out', 'ghost');
  }
  return x;
}

// ===== DRIVER APP: Status tab (vehicle step, documents, review, face check), Route tab, Earnings tab =====
function driver() {
  if (S.dlog < 2)
    return login(
      'dlog',
      '0312 5557734',
      '715204',
      'Drive with Mehfooz Rah',
      'Monthly riders near your route. Verified drivers only.',
    );
  const sad = S.who == 'Sadia',
    name = sad ? 'Sadia Noor' : S.who == 'Imran' ? 'Imran Ali' : 'Ayesha Khan',
    fem = S.who != 'Imran',
    st = sad ? S.status : 'verified',
    ver = st == 'verified';
  let x = `<div class="pill">${[
    ['Ayesha', 'Ayesha'],
    ['Sadia', 'Sadia (new)'],
    ['Imran', 'Imran'],
  ]
    .map((y) => B('who:' + y[0], y[1], S.who == y[0] ? 'p' : '', 'style="font-size:13px"'))
    .join(
      '',
    )}</div><p class="m s" style="text-align:center">Demo: switch between three drivers</p>`;
  x += `<div class="row"><h2>${name}</h2>${S.acct[name] ? T(S.acct[name], 'bd') : ver ? T('✓ Verified') : T(st == 'pending' ? 'Under review' : st == 'approved' ? 'Approved' : st == 'rejected' ? 'Rejected' : 'Not verified', 'wn')}</div><p class="m s">${fem ? 'Pink Cab eligible: female, from CNIC' : 'Standard rides only'}</p>`;
  if (S.dtab == 'Status') {
    const steps = [
        'Vehicle and documents submitted',
        'Approved by admin',
        'Face matched to CNIC',
        'Visible to riders',
      ],
      at = ver ? 4 : st == 'approved' ? 2 : st == 'pending' ? 1 : 0;
    x += C(
      `<div class="lad">${steps.map((y, i) => `<div><span class="dot ${i < at ? 'on' : ''}"></span><span class="${i < at ? '' : 'm'}">${y}</span></div>`).join('')}</div>`,
    );
    if (ver)
      x += `<div class="banner" style="background:var(--tealbg);color:var(--teal)"><b>You are visible to riders near your route.</b></div>`;
    else if (st == 'pending')
      x += `<div class="banner" style="background:var(--warnbg);color:var(--warn)"><b>Under review</b><p class="s">An admin is checking your documents.</p></div><a href="#admin">${B('', 'Open admin portal to approve', '', 'style="width:100%;pointer-events:none"')}</a>`;
    else if (st == 'approved')
      x +=
        `<div class="banner" style="background:var(--tealbg);color:var(--teal)"><b>Documents approved</b><p class="s">One step left: a one-time face check.</p></div>` +
        B('face:1', 'Start face check', 'k');
    else {
      if (st == 'rejected')
        x += `<div class="banner" style="background:var(--badbg);color:var(--bad)"><b>Rejected</b><p class="s">${esc(S.reason)}</p></div>`;
      if (S.sstep == 0)
        x += C(
          `<p class="m s" style="font-weight:700">STEP 1 OF 2 · VEHICLE</p><label for="veh" class="m s">Vehicle</label><input id="veh" value="Suzuki Alto, white"><label for="plt" class="m s">Plate number</label><input id="plt" value="PSH-6630"><div class="row" style="flex-wrap:nowrap"><div style="flex:1"><label for="sts" class="m s">Seats</label><input id="sts" value="3" inputmode="numeric"></div><div style="flex:2"><label for="hrs" class="m s">Hours</label><input id="hrs" value="07:00–14:00"></div></div><p class="m s">Your current location is saved as your start point.</p>${B('sstep', 'Save and continue', 'p')}`,
        );
      else
        x += C(
          `<p class="m s" style="font-weight:700">STEP 2 OF 2 · DOCUMENTS</p>${DOCS.map((y, i) => `<div class="row"><span>${y}</span>${i < S.up ? T('Uploaded') : B('up', 'Take photo', '', i > S.up ? 'disabled' : '')}</div>`).join('')}<p class="m s">${4 - S.up ? 4 - S.up + ' still missing' : 'All four ready'}</p>${B('submit', 'Submit for review', 'p', S.up < 4 ? 'disabled' : '')}`,
        );
    }
  } else if (S.dtab == 'Route') {
    if (!ver) return x + C('<p class="m">Routes appear after you are verified.</p>');
    const r = ROUTES[S.route],
      mine = S.drv == name;
    x +=
      B(
        'live',
        S.live ? 'Live location sharing: On' : 'Live location sharing: Off',
        S.live ? 't' : '',
      ) +
      C(`<h3>${r[0]} → ${r[1]}</h3><p class="m s">${r[2]} and ${r[3]}, Mon–Fri</p>`) +
      map() +
      C(
        `<div class="row"><b>${rname()}</b>${T(mine ? PH[S.phase] : 'Not booked yet', 'wn')}</div>${mine ? B('go', 'Confirm ' + (S.phase >= 2 ? 'drop-off' : 'pickup'), 't', S.phase == 1 || S.phase == 3 ? '' : 'disabled') : '<p class="m s">Accept this driver in the rider app to run the trip.</p>'}`,
      ) +
      (sad
        ? ''
        : C(`<div class="row"><b>Mahnoor Khan</b>${T('✓ Picked up')}</div>`) +
          C(
            `<div class="row"><b>Hira Shah</b>${S.noshow ? T('No-show, 1 strike', 'bd') : B('noshow', 'Report no-show')}</div>`,
          ));
  } else {
    const n = S.acct[name] == 'Banned' ? 5 : S.strikes[name];
    x +=
      C(
        `<h3>December earnings</h3><h1>${rs(sad ? 0 : S.who == 'Imran' ? 17000 : 25500)}</h1><p class="m s">${sad ? 'No routes yet' : 'Monthly fees agreed with riders'}</p>`,
      ) +
      C(
        `<h3>Strikes and status</h3>${ladder(n)}${L('On-time trips', sad ? 'No trips yet' : '96%')}<p class="m s">3 strikes suspend the account. 5 ban its CNIC and phone.</p>`,
      ) +
      B('dlogout', 'Log out', 'ghost');
  }
  return x;
}

// ===== ADMIN PORTAL: Overview, Verification (approve/reject), Complaints, Accounts =====
function admin() {
  const t = S.atab,
    tabs = ['Overview', 'Verification', 'Complaints', 'Accounts'];
  let x = '';
  if (t == 'Overview') {
    const pend =
      Object.values(S.q).filter((v) => v == 'pending').length + (S.status == 'pending' ? 1 : 0);
    x = `<div class="kpis">${[
      ['Verified riders', '412'],
      ['Active monthly plans', S.drv ? 187 : 186],
      ['Verified drivers', S.status == 'verified' ? 65 : 64],
      ['Pending approvals', pend],
      ['Open complaints', S.cases.filter((c) => c.open).length],
    ]
      .map((k) => C(`<span class="m s">${k[0]}</span><b>${k[1]}</b>`))
      .join(
        '',
      )}</div><div class="two">${C('<h3>Live trip</h3>' + map())}${C(`<h3>Fleet now</h3>${L('PSH-2471, Hayatabad', T('On route'))}${L('PSH-1188, Saddar', T('Delayed 8 min', 'wn'))}${L('PSH-9054, Board Bazaar', T('On route'))}${L('ICT-4412, G-11 to H-12', T('At drop-off'))}`)}</div>`;
  } else if (t == 'Verification') {
    const q = [
      ['Sadia Noor', '17301-4829153-6', 'Suzuki Alto', 'PSH-6630', 'Female'],
      ['Kamran Yousaf', '17301-7391842-5', 'Suzuki Bolan', 'PSH-1234', 'Male'],
      ['Nadia Hussain', '17301-2648190-8', 'Suzuki Cultus', 'PSH-3310', 'Female'],
    ];
    const stOf = (n) => (n == 'Sadia Noor' ? S.status : S.q[n]);
    const n = q.find((y) => y[0] == S.sel) || q[0],
      st = stOf(n[0]);
    x =
      `<div class="adm"><div class="side">${q.map((y) => B('sel:' + y[0], `${y[0]}<br><span class="s m">${{ new: 'Not submitted', pending: 'Pending', approved: 'Approved', verified: 'Verified', rejected: 'Rejected' }[stOf(y[0])]}</span>`, S.sel == y[0] ? 'on' : '')).join('')}</div><div class="main col">` +
      C(
        `<div class="row"><div><h2>${n[0]}</h2><p class="m s">CNIC ${n[1]} · ${n[4]} · ${n[2]} (${n[3]})</p></div>${T(st == 'new' ? 'Not submitted' : st, st == 'rejected' ? 'bd' : st == 'pending' || st == 'new' ? 'wn' : 'ok')}</div><div class="docs">${DOCS.map((y) => `<div class="col" style="gap:6px"><div class="doc" role="img" aria-label="${y} photo"><svg width="56" height="40" viewBox="0 0 56 40" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"><rect x="1" y="1" width="54" height="38" rx="4"/><circle cx="16" cy="17" r="6"/><path d="M28 13h18M28 21h14M8 31h40"/></svg></div><b class="s">${y}</b></div>`).join('')}</div><div class="card" style="background:var(--bg)"><b>Before approving, check that</b><ul class="m" style="margin:6px 0 0;padding-left:20px"><li>name and CNIC number match on every document</li><li>the CNIC and licence photos are the same person</li><li>the police certificate is recent and names this driver</li></ul></div>${st == 'pending' ? `<div class="row" style="flex-wrap:wrap">${B('ok', 'Approve', 't')}<input id="why" placeholder="Reason for rejection" style="flex:1 1 200px;width:auto" aria-label="Reason for rejection">${B('no', 'Reject', 'r')}</div>` : st == 'new' ? '<p class="m">Waiting for the driver to submit from the driver app.</p>' : ''}`,
      ) +
      '</div></div>';
  } else if (t == 'Accounts') {
    x = [
      ['Ayesha Khan', 'Driver', '17301-5520917-2', '0333 5550142'],
      ['Imran Ali', 'Driver', '17301-2094463-7', '0345 5558820'],
      ['Bilal Shah', 'Driver', '17301-8812034-9', '0301 5552267'],
      ['Sana Ahmed', 'Rider', '17301-6643108-4', '0300 1234567'],
    ]
      .map((a) =>
        C(
          `<div class="row"><div><h3>${a[0]} · ${a[1]}</h3><span class="m s">CNIC ${a[2]} · ${a[3]}</span></div>${S.acct[a[0]] ? T(S.acct[a[0]], 'bd') : ladder(S.strikes[a[0]])}</div><div class="row" style="justify-content:flex-start">${B('acc:' + a[0] + ':Warn', 'Add strike')}${B('acc:' + a[0] + ':Suspended', 'Suspend')}${B('acc:' + a[0] + ':Banned', 'Ban CNIC and phone', 'r')}${B('acc:' + a[0] + ':Restore', 'Restore')}</div>`,
        ),
      )
      .join('');
  } else {
    x =
      S.cases
        .map((c, i) =>
          C(
            `<div class="row"><h3>${esc(c.who)}: ${esc(c.t)}</h3>${T(c.open ? 'Open' : c.res, c.open ? 'wn' : 'ok')}</div><p class="m s">Raised by ${esc(c.by)}. GPS trail: due 07:30, 1.8 km away at 07:41, reached pickup 07:55.</p><svg viewBox="0 0 340 80" style="max-width:440px;width:100%" role="img" aria-label="GPS trail of the trip"><path d="M20 62L110 55L170 25L320 20" fill="none" stroke="#16736f" stroke-width="3" stroke-dasharray="6"/><g fill="currentColor" font-size="10"><circle cx="20" cy="62" r="5"/><text x="8" y="77">07:30</text><circle cx="170" cy="25" r="5"/><text x="156" y="44">07:41</text><circle cx="320" cy="20" r="5"/><text x="300" y="40">07:55</text></g></svg>${c.open ? `<div class="row" style="justify-content:flex-start">${B('case:' + i + ':strike', 'Add strike', 'p')}${B('case:' + i + ':Suspended', 'Suspend')}${B('case:' + i + ':Banned', 'Ban', 'r')}${B('case:' + i + ':Dismissed', 'Dismiss')}</div>` : ''}`,
          ),
        )
        .join('') || C('<p class="m">No complaints.</p>');
  }
  return `<div class="wrap col"><div class="row"><h2>Admin portal</h2><span class="m s">admin@mehfoozrah.pk</span></div><div class="row" style="justify-content:flex-start">${tabs.map((y) => B('atab:' + y, y, t == y ? 'p' : '')).join('')}</div>${x}</div>`;
}

// ===== PAGES: #home, #rider, #driver, #admin in the address bar =====
const view = () => {
  const v = location.hash.slice(1);
  return ['rider', 'driver', 'admin'].includes(v) ? v : 'home';
};

// ===== RENDER: draws the current page into <main id="app"> =====
function render() {
  const v = view(),
    sc = document.querySelector('.scr'),
    y = sc ? sc.scrollTop : 0;
  document.getElementById('nav').innerHTML = [
    ['home', 'Home'],
    ['rider', 'Rider app'],
    ['driver', 'Driver app'],
    ['admin', 'Admin portal'],
  ]
    .map((n) => `<a href="#${n[0]}" class="${v == n[0] ? 'on' : ''}">${n[1]}</a>`)
    .join('');
  document.body.classList.toggle('pinkmode', v == 'rider' && S.pink);
  let o;
  if (v == 'rider')
    o = `<div class="wrap">${phone(rider(), S.rlog > 2 && ['Plan', 'Track', 'Account'], S.tab, 'tab')}</div>`;
  else if (v == 'driver')
    o = `<div class="wrap">${phone(driver(), S.dlog > 1 && ['Status', 'Route', 'Earnings'], S.dtab, 'dtab')}</div>`;
  else if (v == 'admin') o = admin();
  else o = home();
  app.innerHTML = o;
  const n = document.querySelector('.scr');
  if (n) n.scrollTop = y;
  move();
}

// ===== MOVING CAR on the map and the arrival time =====
function move() {
  const p = document.getElementById('path'),
    c = document.getElementById('car');
  if (!p) return;
  const q = p.getPointAtLength(S.pos * p.getTotalLength());
  c.setAttribute('cx', q.x);
  c.setAttribute('cy', q.y);
  const e = document.getElementById('eta');
  if (e)
    e.textContent =
      S.phase % 2 || S.phase == 4
        ? 'Confirmed by geofence'
        : 'Arrives in ' + Math.max(1, Math.ceil(((S.phase < 2 ? 0.2 : 1) - S.pos) * 12)) + ' min';
}

// ===== TIMER: moves the car every second during a trip =====
const tick = setInterval(() => {
  if (!S.live || !S.drv || (S.phase != 0 && S.phase != 2)) return;
  const goal = S.phase ? 1 : 0.2;
  S.pos = Math.min(goal, S.pos + 0.04);
  if (S.pos == goal) {
    S.phase++;
    render();
  } else move();
}, 1000);

// ===== POP-UP message =====
function toast(m) {
  const t = document.getElementById('toast');
  t.textContent = m;
  t.style.display = 'block';
  clearTimeout(t.h);
  t.h = setTimeout(() => (t.style.display = 'none'), 2400);
}

// ===== BUTTON ACTIONS: every button has data-a="name"; this decides what each name does =====
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const [a, x, z] = b.dataset.a.split(':');
  if (['tab', 'dtab', 'atab'].includes(a)) {
    S[a] = x;
    S.view = null;
  }
  if (a == 'go' && x) {
    location.hash = x;
    return;
  }
  if (a == 'reset') {
    S = fresh();
    toast('Demo reset');
  }

  // --- Login steps (Send code, Verify) ---
  if (a == 'rlog' || a == 'dlog') S[a]++;
  if (a == 'rlogback') S.rlog = 0;
  if (a == 'dlogback') S.dlog = 0;
  if (a == 'rg') {
    S.rg = x;
    if (x == 'male') S.pink = false;
  }
  if (a == 'rin') S.rlog = 3;
  if (a == 'rlogout') {
    S.rlog = 0;
    S.tab = 'Plan';
  }
  if (a == 'dlogout') {
    S.dlog = 0;
    S.dtab = 'Status';
  }
  if (a == 'who') {
    S.who = x;
    S.dtab = 'Status';
  }
  if (a == 'day') S.days = S.days.includes(x) ? S.days.filter((d) => d != x) : [...S.days, x];

  // --- Pink Cab switch ---
  if (a == 'pinkset' && S.rg == 'female') {
    S.pink = x == '1';
    S.search = S.search;
    const d0 = drivers().find((v) => v.n == S.drv);
    if (S.pink && d0 && !d0.f) {
      S.drv = null;
      toast('Pink Cab on: male driver removed from your route');
    }
  }
  if (a == 'pink') {
    S.pink = !S.pink;
    const d = drivers().find((v) => v.n == S.drv);
    if (S.pink && d && !d.f) {
      S.drv = null;
      toast('Pink Cab on: male driver removed from your route');
    }
  }

  // --- Find drivers, view a driver, accept a driver ---
  if (a == 'search') S.search = true;
  if (a == 'view') S.view = x || null;
  if (a == 'accept') {
    S.drv = x;
    S.phase = 0;
    S.pos = 0;
    S.stars = 0;
    S.view = null;
    S.tab = 'Track';
    toast('Route booked with ' + x);
  }

  // --- Trip: confirm boarding / drop-off, rating, live sharing, complaint ---
  if (a == 'go' && !x && a) {
    S.phase++;
    toast(S.phase == 2 ? 'Pickup confirmed' : 'Drop-off confirmed');
  }
  if (a == 'again') {
    S.phase = 0;
    S.pos = 0;
    S.stars = 0;
  }
  if (a == 'star') {
    S.stars = +x;
    toast('Rating saved');
  }
  if (a == 'live') S.live = !S.live;
  if (a == 'complain') {
    S.cases.unshift({
      who: S.drv,
      by: rname(),
      t: document.getElementById('ct').value,
      open: true,
    });
    toast('Complaint sent to admin');
  }

  // --- Driver application: vehicle step, documents, submit, face check ---
  if (a == 'sstep') S.sstep = 1;
  if (a == 'up') S.up++;
  if (a == 'submit') {
    S.status = 'pending';
    S.sel = 'Sadia Noor';
    toast('Sent for review');
  }
  if (a == 'face') {
    S.face = +x;
    if (S.face > 4) {
      S.face = 0;
      S.status = 'verified';
      toast('Sadia is verified and visible to riders');
    }
  }
  if (a == 'noshow') {
    S.noshow = true;
    toast('No-show logged. Rider gets a strike');
  }

  // --- Admin: choose, approve or reject a driver ---
  if (a == 'sel') S.sel = x;
  if (a == 'ok') {
    if (S.sel == 'Sadia Noor') S.status = 'approved';
    else S.q[S.sel] = 'approved';
    toast(S.sel + ' approved');
  }
  if (a == 'no') {
    const why = document.getElementById('why').value.trim();
    if (!why) return toast('Give a reason so the driver can fix it');
    if (S.sel == 'Sadia Noor') {
      S.status = 'rejected';
      S.reason = why;
      S.up = 0;
      S.sstep = 1;
    } else S.q[S.sel] = 'rejected';
    toast(S.sel + ' rejected');
  }

  // --- Admin: strikes, suspend, ban, restore, complaints ---
  if (a == 'acc') {
    if (z == 'Restore') {
      delete S.acct[x];
      S.strikes[x] = 0;
    } else if (z == 'Warn') S.strikes[x]++;
    else S.acct[x] = z;
    if (S.drv == x && (S.acct[x] || S.strikes[x] >= 3)) S.drv = null;
    toast(x + ' updated');
  }
  if (a == 'case') {
    const c = S.cases[x];
    c.open = false;
    c.res = z == 'strike' ? 'Strike added' : z;
    if (z == 'strike') {
      if (++S.strikes[c.who] >= 3 && S.drv == c.who) S.drv = null;
    } else if (z != 'Dismissed') {
      S.acct[c.who] = z;
      if (S.drv == c.who) S.drv = null;
    }
  }
  render();
});
document.addEventListener('change', (e) => {
  if (e.target.id == 'rt') {
    S.route = +e.target.value;
    S.drv = null;
    S.search = false;
    render();
  }
});
addEventListener('hashchange', render);
render();

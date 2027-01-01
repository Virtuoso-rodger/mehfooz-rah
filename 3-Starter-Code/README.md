# Mehfooz Rah

A verified monthly pick-and-drop platform for Pakistan. Riders and parents are matched with verified drivers nearby. Pink Cab matches female riders with verified female drivers only.

**FYP, BSCS-7B, IMSciences.** Team: Daniyal Ahsan Yousafzai, Zahra Batool, Syed Abuzar. Supervisor: Dr. Bahar Ali.

## What is in this repository

| Folder | What it is | Increment |
| --- | --- | --- |
| `mobile/` | React Native (Expo) Android app for riders and drivers, with role-based screens | 2 |
| `admin/` | React (Vite) web portal where admins approve or reject drivers | 2 |
| `firebase/` | Firestore and Storage Security Rules, indexes, `firebase.json` | 1–2 |
| `face-service/` | Python FastAPI service for the one-time driver face match | 3 (skeleton) |
| `docs/` | Firestore data model | 1 |

### Status

- **Increment 1 (done):** requirements, Chapters 1–3, Firestore data model, wireframes.
- **Increment 2 (in this code):** phone OTP login, role selection, driver profile and document upload, pending status, admin approval, rider route request with Pink Cab.
- **Increment 3 (next semester):** face verification, distance matching, live tracking, geofence.
- **Increment 4 (next semester):** ratings, penalties, complaints, testing, deployment.

The `matching.js` helper and the face service are early skeletons for Increment 3.

## Tests

```bash
cd mobile && npm test                 # validation and matching (test plan TC-01, TC-07, TC-08)
cd face-service && pytest             # API tests, with the face model faked
firebase emulators:start              # then try the rules from the Emulator UI
```

## Upload to GitHub

```bash
git init
git add .
git commit -m "Increment 2: OTP login, driver onboarding, admin approval, route request"
git branch -M main
git remote add origin https://github.com/<your-account>/mehfooz-rah.git
git push -u origin main
```

## Setup

### 1. Firebase project

1. Create a project at <https://console.firebase.google.com>.
2. Turn on **Authentication → Phone**, **Firestore**, **Storage** and **Cloud Messaging**.
3. Add an **Android app** (package `pk.mehfoozrah.app`). Download `google-services.json` into `mobile/`.
4. Add a **Web app** and copy its config into `admin/.env` (see `admin/.env.example`).
5. Install the CLI and deploy the rules:

```bash
npm install -g firebase-tools
firebase login
cd firebase
firebase use --add            # pick your project
firebase deploy --only firestore:rules,firestore:indexes,storage
```

6. Admins sign in to the portal with email and password. Turn on **Authentication → Email/Password**, add an admin user under **Authentication → Users**, then in Firestore create `users/<that uid>` with `role: "admin"`. Nobody can make themselves admin from the apps; the rules block it.

### 2. Mobile app

React Native Firebase needs native code, so it runs in an **Expo development build**, not Expo Go.

```bash
cd mobile
npm install
npx expo prebuild
npx expo run:android          # phone connected with USB debugging on
```

For testing without SMS, add a test number in Firebase Console → Authentication → Phone → *Phone numbers for testing*.

### 3. Admin portal

```bash
cd admin
cp .env.example .env          # fill in the web config
npm install
npm run dev                   # opens http://localhost:5173
```

### 4. Face service (Increment 3)

```bash
cd face-service
python -m venv .venv
source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Open <http://localhost:8000/docs> to try `/verify`.

## Team split (suggested)

- **Syed Abuzar:** Firebase setup, rules, face service.
- **Daniyal Ahsan Yousafzai:** mobile app, maps and GPS.
- **Zahra Batool:** admin portal, UI/UX, documentation.

Use one branch per feature (`feature/otp-login`, `feature/admin-approval`) and merge through pull requests.

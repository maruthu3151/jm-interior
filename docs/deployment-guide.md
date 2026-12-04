# JM INTERIOR — Setup, Firebase, Admin & Deployment Guide

## 1. Firebase Project Setup
1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. **Authentication**:
   - Enable **Phone** sign-in provider.
   - Add your local (`localhost`) and production Vercel domain to **Authorized domains**.
3. **Cloud Firestore**:
   - Create a Firestore database in production mode.
   - Deploy `firebase/firestore.rules` and `firebase/firestore.indexes.json` using Firebase CLI:
     ```bash
     firebase deploy --only firestore:rules,firestore:indexes
     ```
4. **Firebase Storage**:
   - Enable Cloud Storage.
   - Deploy `firebase/storage.rules`:
     ```bash
     firebase deploy --only storage
     ```
5. **Service Account (Backend)**:
   - Go to **Project Settings → Service Accounts → Generate new private key**.
   - Store the JSON securely (never commit to GitHub). Set `FIREBASE_SERVICE_ACCOUNT_PATH` (local) or `FIREBASE_SERVICE_ACCOUNT_JSON` (cloud) in `backend/.env`.

## 2. Authorized Admin Setup
1. In `backend/.env`, set `ADMIN_PHONE_NUMBERS` in E.164 format (comma-separated):
   ```env
   ADMIN_PHONE_NUMBERS=+917358549554,+919342004411,+918610645452
   ```
2. When any of those numbers signs in via Mobile OTP on `/login`, `POST /api/v1/auth/session` verifies the Firebase ID token, checks `ADMIN_PHONE_NUMBERS`, assigns the `role: "admin"` custom claim via Firebase Admin SDK, and grants access to `/admin`.
3. Unauthorized phone numbers are automatically assigned `role: "client"` and blocked from `/admin` and all `/api/v1/admin/*` endpoints.

## 3. Gmail / SMTP Setup (Contact Enquiries)
Set in `backend/.env`:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your_gmail@gmail.com
SMTP_PASSWORD=your_16_char_app_password
SMTP_FROM_EMAIL=your_gmail@gmail.com
CONTACT_RECEIVER_EMAIL=your_gmail@gmail.com
```
If left blank, enquiries are still safely persisted to Firestore (`enquiries` collection) and the user is informed clearly without fake email confirmation.

## 4. Backup & Recovery Strategy
- Enable **Firestore Scheduled Backups** or daily `gcloud firestore export gs://<backup-bucket>` in Google Cloud.
- Enable **Cloud Storage Object Versioning** on your media bucket to recover accidentally deleted project/gallery images.

## 5. Deployment
- **Frontend (Vercel)**: Connect GitHub repo, set Root Directory to `frontend`, add all `VITE_*` variables from `frontend/.env.example`, and deploy (`frontend/vercel.json` handles SPA routing).
- **Backend (Render / Railway / Cloud Run)**: Deploy `backend/` using `backend/Dockerfile`, set all environment variables from `backend/.env.example`, and set `ALLOWED_ORIGINS` to your production Vercel URL.

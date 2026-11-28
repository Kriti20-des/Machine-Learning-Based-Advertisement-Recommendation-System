# IdeactraConnect - Setup, Verification & Debugging Guide

Welcome to the **IdeactraConnect** developer documentation. This guide is designed to help you get the complete full-stack project (FastAPI Backend + React Frontend + PostgreSQL Database) running, verified, and debugged locally or in production.

---

## Table of Contents
1. [Running and Verifying the Project](#1-running-and-verifying-the-project)
2. [Frontend Setup](#2-frontend-setup)
3. [Backend Setup](#3-backend-setup)
4. [Database Verification](#4-database-verification)
5. [Authentication Verification](#5-authentication-verification)
6. [Messaging Verification](#6-messaging-verification)
7. [Notification Verification](#7-notification-verification)
8. [Deployment Verification](#8-deployment-verification)
9. [Common Debugging Guide](#9-common-debugging-guide)
10. [Final Developer Checklist](#10-final-developer-checklist)

---

## 1. Running and Verifying the Project

IdeactraConnect uses a decoupled architecture:
* **Frontend**: React (Vite) + Tailwind CSS + Lucide Icons.
* **Backend**: FastAPI (Python) + SQLAlchemy ORM + WebSockets.
* **Database**: PostgreSQL (Local or Render Managed).

When running correctly, the frontend connects to the backend REST API for data and maintains a single global WebSocket session for real-time chat, typing states, user presence, and notification dispatches.

---

## 2. Frontend Setup

### Installation Steps
1. Navigate to the frontend directory:
   ```bash
   cd "ideactra frontend"
   ```
2. Install Node.js dependencies:
   ```bash
   npm install
   ```

### Running Locally
* Start the Vite development server:
  ```bash
  npm run dev
  ```
* **Local URL**: `http://localhost:5173`
* **Production URL**: Host provider domain (e.g. `https://ideactraconnect.onrender.com` or custom domain).

### How to Verify Frontend is Working
1. Open `http://localhost:5173` in your browser.
2. You should see the Ideactra login/dashboard interface.
3. Open your browser **Developer Tools** (F12 or `Cmd+Option+I` on Mac / `Ctrl+Shift+I` on Windows):
   * **Checking Browser Console Errors**: Open the **Console** tab. Look for red error messages. If you see CORS or network failure logs, your backend might not be running or the `.env` API URL is wrong.
   * **Checking Network Tab Requests**: Open the **Network** tab, filter by `Fetch/XHR`, and refresh. You should see API requests to `http://localhost:8000/auth/me` or other endpoints returning `200 OK` or `401 Unauthorized` (if not logged in).

---

## 3. Backend Setup

### Prerequisites & Python Virtual Environment
1. Navigate to the backend directory:
   ```bash
   cd "Ideactra Backend"
   ```
2. Activate your virtual environment:
   * **macOS / Linux**:
     ```bash
     source venv/bin/activate
     ```
   * **Windows**:
     ```bash
     venv\Scripts\activate
     ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### Running FastAPI Server
1. Run the Uvicorn hot-reloader:
   ```bash
   uvicorn app.main:app --reload
   ```
2. **Local URL**: `http://localhost:8000`
3. **Production URL**: Host provider domain (e.g. `https://ideactraconnect-backend.onrender.com`).
4. **Swagger Documentation URL**: `http://localhost:8000/docs`

### How to Test APIs from Swagger
1. Open `http://localhost:8000/docs` in your browser.
2. Select any endpoint (e.g., `GET /users/search`).
3. Click the **"Try it out"** button.
4. Input query parameters if required and click **"Execute"**.
5. **Testing Secured Endpoints**:
   * Login using the `POST /auth/login` endpoint.
   * Copy the returned `access_token` string.
   * Scroll to the top of the Swagger page, click the **"Authorize"** button, type `Bearer <your_token>`, and click Authorize. All secured requests will now include your JWT token.

---

## 4. Database Verification

### PostgreSQL Setup
* **Local Database**: Make sure PostgreSQL is running on port `5432` and a database named `ideactra_social` exists.
* **Render PostgreSQL**: In production, create a PostgreSQL service on Render and copy its **External Database URL**. Set this in the backend environment as `DATABASE_URL`.

### How to Connect using psql
Open your terminal and connect to your local or remote database:
```bash
# Connect locally (default user 'postgres' or your system username)
psql -U postgres -d ideactra_social

# Connect using a connection string
psql postgres://username:password@localhost:5432/ideactra_social
```

### Essential SQL Commands for Verification
Use these commands inside the `psql` shell to inspect your data:
* **List all tables**:
  ```sql
  \dt
  ```
* **View table schema details**:
  ```sql
  \d users
  ```
* **Verify registered users**:
  ```sql
  SELECT id, email, full_name, username FROM users;
  ```
* **Verify stored chat messages**:
  ```sql
  SELECT id, conversation_id, sender_id, content, is_read, created_at FROM messages ORDER BY created_at DESC LIMIT 10;
  ```
* **Verify triggered notifications**:
  ```sql
  SELECT id, user_id, sender_id, type, content, is_read FROM notifications ORDER BY created_at DESC LIMIT 10;
  ```
* **Quit psql**:
  ```sql
  \q
  ```

---

## 5. Authentication Verification

### Login Types Supported
1. **Email/Password Login**: Verified locally through standard hashed credentials stored in the `users` table.
2. **JWT Authentication**: On successful login, the backend returns a signed JSON Web Token (JWT) in the header and payload.
3. **Google & GitHub OAuth**: Uses redirection flows to log in users using external providers.

### How to Verify JWT is Generated
1. Log in via the frontend.
2. Open Browser DevTools -> Go to the **Application** tab (Chrome) or **Storage** tab (Firefox).
3. Expand **Local Storage** -> Select your local domain (`http://localhost:5173`).
4. Look for the key `token`. Its value should be a long string starting with `eyJhbGciOi...` (your JWT token).

### How to Verify OAuth Callback Flow
1. Verify redirect callback URLs are registered in Google Cloud Console or GitHub Developer settings:
   * Google callback: `http://localhost:8000/auth/google/callback`
   * GitHub callback: `http://localhost:8000/auth/github/callback`
2. Click "Sign in with GitHub/Google" on the login screen.
3. Verify you are redirected to the provider's approval screen, then redirected back to `/auth-callback?token=...` on the frontend, which handles the session hydration and redirects you to the feed.

---

## 6. Messaging Verification

### How to Test Messaging Between Two Accounts
1. Open a normal browser window (logged into **User A**).
2. Open an **Incognito window** or a different browser (logged into **User B**).
3. Navigate to `http://localhost:5173/messaging`.
4. Ensure both accounts are **connected** (network connection accepted).
5. Type a message from User A and click Send. It should instantly display in User B's chat log.

### How to Verify WebSocket Connection
1. In Browser DevTools, go to the **Network** tab.
2. Select the **WS** filter.
3. Refresh the page. You should see an active connection named `user_id?token=...`.
4. Click on the connection and choose the **Messages** or **Frames** sub-tab. You will see live WebSocket frames passing back and forth.

### Live UI Checks
* **Typing Indicators**: In User A's chat box, type a message. In User B's screen, look for a bouncing three-dot typing animation below the chat.
* **Online/Offline Status**: Log out of User B. On User A's screen, the green indicator dot next to B's name should turn gray, displaying `⚫ Offline` and a relative timestamp (e.g., `active 2m ago`).
* **Read Receipts**: Send a message from User A to B. User A will see a single gray checkmark (`✓`). Once User B opens that conversation, User A's bubble icon instantly changes to double cyan checkmarks (`✓✓`).

---

## 7. Notification Verification

### How to Trigger Notifications
Perform the following actions from **User A** to **User B**:
* **Follow**: Click the "Follow" button on User B's profile page.
* **Connection Request**: Click the "Connect" button on B's profile or search card.
* **Comments & Likes**: Like or comment on a post authored by User B.
* **Mentions**: Publish a post or comment containing `@username_of_user_b`. The backend regex parser will identify the mention and trigger an alert.

### How to Verify Notification Badges
1. When User A triggers any event, User B's screen will receive a live WebSocket broadcast.
2. The bell icon in B's navbar will display a red count badge pulsing with animation.
3. Clicking the bell will toggle a dropdown list displaying the 5 most recent notifications.
4. Clicking "See all notifications" loads the Notifications page with clear category icons and timestamps.

---

## 8. Deployment Verification

### Render Deployment Configuration
* **Frontend**: Deploy as a **Static Site**.
  * Build Command: `npm run build`
  * Publish Directory: `dist`
* **Backend**: Deploy as a **Web Service**.
  * Start Command: `uvicorn main:app --host 0.0.0.0 --port 10000`

### Required Environment Variables on Render
Configure these environment variables in your backend service panel:
```env
DATABASE_URL=postgresql://... (your Render database internal URL)
SECRET_KEY=your_secure_random_key
SESSION_SECRET=your_secure_random_session_key
FRONTEND_URL=https://your-frontend-subdomain.onrender.com
GOOGLE_CLIENT_ID=your_id
GOOGLE_CLIENT_SECRET=your_secret
GOOGLE_REDIRECT_URI=https://your-backend-subdomain.onrender.com/auth/google/callback
GITHUB_CLIENT_ID=your_github_id
GITHUB_CLIENT_SECRET=your_github_secret
GITHUB_REDIRECT_URI=https://your-backend-subdomain.onrender.com/auth/github/callback
```

### Auto-Deploy Verification
* Verify that "Auto-Deploy" is checked on Render.
* Commit your code and push to `main` on GitHub. Check the Render dashboard logs to verify that the build succeeds and the container restarts without errors.

---

## 9. Common Debugging Guide

### 1. Frontend Issues
* **Logs to check**: Open browser console (F12).
* **Fixing CORS Errors**: Ensure `FRONTEND_URL` on the backend matches the frontend's origin exactly (including `http://` or `https://` and port numbers) and check `app/main.py` CORS middleware origins list.
* **Blank Page on Load**: Look for javascript compilation errors or missing environment variables (e.g. `VITE_API_URL` not defined).

### 2. Backend Issues
* **Logs to check**: Check the uvicorn terminal console.
* **Database Connection Failure**: Check that your PostgreSQL service is running. If connecting to a remote db, verify your IP is not blocked by a firewall.
* **Schema Out of Sync**: If you receive relation database errors after pulling new code, run:
  ```bash
  PYTHONPATH=. venv/bin/python app/database/init_migration.py
  ```

### 3. OAuth Failures
* **Redirect URI Mismatch**: Double check that the redirect callback URI registered in the provider console matches your server `.env` variables exactly.
* **Invalid Secrets**: Regress client secrets in developer portals if authentication requests return `401 Unauthorized` or token exchange errors.

### 4. WebSocket Failures
* **WS Connection Closed (1006 / 1008)**:
  * Check the Network tab's WS frames. If it disconnects with `1008`, your JWT token might be invalid or expired.
  * Verify that the client protocol is matching (use `wss://` when running on HTTPS, and `ws://` on local HTTP).

---

## 10. Final Developer Checklist

Before pushing changes to staging or production, check off all of the following features:

- [ ] **Frontend Running**: Serves cleanly on `http://localhost:5173` without compile warnings.
- [ ] **Backend Running**: Responds on `http://localhost:8000/docs` with hot-reload active.
- [ ] **Database Connected**: Reads/writes records and schema migrations execute successfully.
- [ ] **JWT Working**: Tokens generated on login, stored in localStorage, and attached to secure requests.
- [ ] **Google OAuth Working**: Users can register and log in with Google accounts.
- [ ] **GitHub OAuth Working**: Users can register and log in with GitHub accounts.
- [ ] **Search Working**: User queries dynamically fetch matched profiles from DB.
- [ ] **Profile Working**: Loads data, displays follower/following counts, and supports avatar photo uploads.
- [ ] **Messaging Working**: Direct messaging sends, receives, and stores chats in PostgreSQL.
- [ ] **Notifications Working**: Triggers alert records for likes, comments, connections, and profile views.
- [ ] **WebSockets Working**: Presence status, typing bubbles, and read receipts update in real-time.
- [ ] **Deployment Successful**: Static site and backend deploy, link correctly, and connect on Render.

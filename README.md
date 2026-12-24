# 3W Chat App

Real-time chat web application with public rooms, today's users, private chat requests, typing indicators, light/dark themes, and multi-tab socket presence.

## Tech Stack

- **Frontend (`/client`)**: React.js (`create-react-app`), React Router, `socket.io-client`, `lucide-react`, plain CSS with CSS variables
- **Backend (`/server`)**: Node.js, Express, Socket.io, MongoDB with Mongoose, JWT (`jsonwebtoken`), `bcryptjs`

Both `/client` and `/server` are self-contained and ready for their own GitHub repositories.

## Local Quick Start

1. Configure environment variables:
   - Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and `JWT_SECRET`.
   - Copy `client/.env.example` to `client/.env` (defaults to `http://localhost:5000`).
2. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
3. Run both apps:
   - **Windows**: Double-click `start-project.bat` in the project root.
   - **Manual**:
     ```bash
     # Terminal 1
     cd server && npm start

     # Terminal 2
     cd client && npm start
     ```

## Deployment Guide

1. **Database (MongoDB Atlas)**: Create a cluster, database user, and copy your `MONGODB_URI`.
2. **Backend (Render)**: Deploy `/server` (`npm install` / `npm start`, health check `/api/health`) with `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN`. See `server/README.md`.
3. **Frontend (Netlify)**: Deploy `/client` (`npm run build`, publish `build`, SPA routing configured in `client/netlify.toml` and `client/public/_redirects`) with `REACT_APP_API_URL` and `REACT_APP_SOCKET_URL`. See `client/README.md`.

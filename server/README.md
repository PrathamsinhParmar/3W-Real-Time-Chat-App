# 3W Chat App — Server

Node.js, Express, Socket.io, and MongoDB/Mongoose backend for **3W Chat App**.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/3w-chat-app
   JWT_SECRET=replace-with-a-strong-random-secret
   CLIENT_ORIGIN=http://localhost:3000
   ```
3. Start the server:
   ```bash
   npm run dev
   ```
   Health check: `GET http://localhost:5000/api/health`

## Deploy to Render + MongoDB Atlas

1. **MongoDB Atlas**:
   - Create a free M0 cluster, add a database user, and allow network access (`0.0.0.0/0` for Render).
   - Copy the connection string for `MONGODB_URI`.
2. **Render**:
   - Push `/server` to its own GitHub repository (or set Root Directory to `server`).
   - Create a new **Web Service** (or use `render.yaml`):
     - Build Command: `npm install`
     - Start Command: `npm start`
     - Health Check Path: `/api/health`
   - Set environment variables:
     - `MONGODB_URI` = your Atlas URI
     - `JWT_SECRET` = strong random secret
     - `CLIENT_ORIGIN` = `https://<your-site>.netlify.app` (comma-separated if multiple)

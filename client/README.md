# 3W Chat App — Client

React.js frontend for **3W Chat App** (`create-react-app`, React Router, `socket.io-client`, `lucide-react`, plain CSS with CSS variables).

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
   REACT_APP_API_URL=http://localhost:5000
   REACT_APP_SOCKET_URL=http://localhost:5000
   ```
3. Start the development server:
   ```bash
   npm start
   ```

## Deploy to Vercel

1. Push `/client` to its own GitHub repository (or import the monorepo and set **Root Directory** to `client`).
2. Vercel will automatically detect Create React App (`npm run build`, output `build`), and `vercel.json` handles SPA routing (`/(.*) -> /index.html`).
3. Add environment variables in **Vercel → Project Settings → Environment Variables**:
   - `REACT_APP_API_URL=https://<your-render-service>.onrender.com`
   - `REACT_APP_SOCKET_URL=https://<your-render-service>.onrender.com`
4. Deploy and add your Vercel URL (`https://<your-app>.vercel.app`) to `CLIENT_ORIGIN` on the backend.

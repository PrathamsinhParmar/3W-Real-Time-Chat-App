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

## Deploy to Netlify

1. Push `/client` to its own GitHub repository (or connect this repo with Base directory `client`).
2. Netlify will automatically detect `netlify.toml` (`npm run build`, publish `build`, and SPA `/* -> /index.html` redirect).
3. Add environment variables in **Netlify → Site settings → Environment variables**:
   - `REACT_APP_API_URL=https://<your-render-service>.onrender.com`
   - `REACT_APP_SOCKET_URL=https://<your-render-service>.onrender.com`
4. Trigger a deploy and add your Netlify URL (`https://<your-site>.netlify.app`) to `CLIENT_ORIGIN` on the backend.

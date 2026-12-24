# 3W Chat App

A mobile-first, real-time chat web application built with **React.js**, **Node.js**, **Express**, **Socket.io**, and **MongoDB (Mongoose)**. Supports guest sessions, registered accounts, public chat rooms, private chat requests, live typing indicators, multi-tab presence, and light/dark themes.

---

## Features

- **Authentication (Guest, Login, Register)**
  - Instant guest access with 3–20 character username validation, online guest uniqueness enforcement, and remembered username.
  - Full account registration and login with `bcryptjs` password hashing and JWT authentication.
  - Token verification on both REST API requests and Socket.io handshakes.
- **Chat Home**
  - Sticky header with TaskPlanet branding, light/dark theme toggle, and profile modal.
  - Community search bar for filtering users and rooms by name or `@username`.
  - Real-time `"N users joined today"` banner.
  - Scrollable shortcut cards (`Unread`, `Your Chats`, `Online Now`, `Create Room`, `Chat With Us`).
  - Segmented tabs: **Your Chats** (with `All`, `Accepted`, `Unread`, `Favourites` filter chips, unread dots, and `Pending` / `New Request` badges), **Rooms** (member/online counts, join & create room), **Today's Users** (quick wave & direct chat), and **Support**.
  - Fixed bottom navigation (`Home`, `Rooms`, `Online`, `Profile`, `Chat`) with a floating new chat button.
- **Conversation Screen**
  - WhatsApp-inspired mobile-first layout (`100dvh` viewport fit) with subtle SVG pattern background and floating pill message input.
  - Right-aligned blue bubbles with timestamps and read/sent ticks; left-aligned bubbles with sender avatar and `@username` in group rooms.
  - Date separators (`Today`, `Yesterday`, formatted date), live typing indicator (`"username is typing..."`), emoji picker, and auto-scroll.
  - Online users drawer for rooms and paginated message history (`50` messages per page).
- **Private Chat Requests**
  - First message to a new user creates a `pending` request; the sender sees `"Waiting for @user to accept or reject"` and cannot send additional messages until accepted.
  - Receiver sees **Accept** and **Reject** controls in real time.
  - Strict participant-only access control on private chat history (`403 Forbidden` for non-participants).
- **Resilience & Validation**
  - Empty messages and messages over `1000` characters are rejected on both client and server.
  - Multi-tab socket tracking (`onlineTracker.js`) keeps a user online until all tabs disconnect.
  - Automatic Socket.io reconnection with automatic rejoining of the active room.

---

## Tech Stack

- **Frontend (`/client`)**: React.js (`create-react-app`), React Router, `socket.io-client`, `lucide-react`, plain CSS with CSS variables, Google **Inter** font
- **Backend (`/server`)**: Node.js, Express, Socket.io, MongoDB with Mongoose, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`

> Both `/client` and `/server` are self-contained and ready for separate GitHub repositories.

---

## Project Structure

```text
3W Chat App/
├── client/                     # React frontend (Vercel-ready)
│   ├── public/
│   │   ├── avatars/            # User profile icons (UserIcon1.png, UserIcon2.png, UserIcon3.jxl)
│   │   ├── Taskplanet.png      # App logo & favicon
│   │   ├── _redirects
│   │   └── index.html
│   ├── src/
│   │   ├── components/         # ChatRoom, MessageInput, OnlineUsersList, TypingIndicator,
│   │   │                       # Header, BottomNav, ChatList, ChatListItem, RoomList,
│   │   │                       # UserList, FilterTabs, MessageBubble, RequestBar, Avatar, StateFeedback
│   │   ├── context/            # AuthContext, ChatStateContext, ThemeContext
│   │   ├── pages/              # JoinScreen, ChatHome
│   │   ├── services/           # api.js (REST), socket.js (Socket.io client)
│   │   └── styles/             # variables.css (light & dark themes), global.css
│   ├── .env.example
│   ├── netlify.toml
│   ├── vercel.json
│   └── package.json
├── server/                     # Express + Socket.io backend (Render-ready)
│   ├── src/
│   │   ├── middleware/         # auth.js (JWT verification)
│   │   ├── models/             # User.js, Room.js, Conversation.js, Message.js
│   │   ├── routes/             # auth.js, rooms.js, users.js, conversations.js, messages.js
│   │   ├── seed/               # defaultRooms.js
│   │   ├── socket/             # index.js (real-time room, private, typing, presence handlers)
│   │   ├── utils/              # onlineTracker.js (multi-tab presence)
│   │   └── server.js
│   ├── .env.example
│   ├── render.yaml
│   └── package.json
├── start-project.bat           # Windows launcher for /server and /client
└── README.md
```

---

## Local Setup

### Prerequisites
- Node.js (v18+ recommended) and npm
- MongoDB (local instance or MongoDB Atlas connection string)

### 1. Configure Environment Variables

**Server (`server/.env`)** — copy from `server/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/3w-chat-app
JWT_SECRET=replace-with-a-strong-random-secret
CLIENT_ORIGIN=http://localhost:3000
```

**Client (`client/.env`)** — copy from `client/.env.example`:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 2. Install Dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 3. Run the Application

- **Windows (one-click)**: Double-click `start-project.bat` in the project root to launch both `/server` and `/client` in separate windows.
- **Manual**:
  ```bash
  # Terminal 1 (Backend)
  cd server
  npm run dev

  # Terminal 2 (Frontend)
  cd client
  npm start
  ```

The frontend runs on `http://localhost:3000` and the backend API on `http://localhost:5000`.

---

## API & Socket Reference

### REST Endpoints
- `GET /api/health` — Server and MongoDB connection status
- `POST /api/auth/guest` — Guest login (3–20 char username, unique among online users)
- `POST /api/auth/register` — Register a new user account
- `POST /api/auth/login` — Login with username/email and password
- `GET /api/auth/me` — Verify JWT and return current user
- `GET /api/rooms` | `POST /api/rooms` | `POST /api/rooms/:id/join` — List, create, and join rooms
- `GET /api/users/today` — List users who joined today + total count
- `GET /api/conversations` | `POST /api/conversations` — List or initiate private conversations
- `PATCH /api/conversations/:id/favourite` | `PATCH /api/conversations/:id/read` — Toggle favourite / mark read
- `GET /api/messages/room/:roomId?page=1&limit=50` — Paginated room history (50/page)
- `GET /api/messages/conversation/:conversationId?page=1&limit=50` — Paginated private history (participants only)

### Socket.io Events
- `joinRoom` / `leaveRoom` — Join or leave a room and broadcast online presence
- `chatMessage` — Send and broadcast room messages
- `privateMessage` — Send private messages (first message creates a `pending` request)
- `requestResponse` — Accept or reject a pending private chat request
- `typing` — Broadcast typing status in rooms and private chats
- `onlineUsers` / `roomOnlineUsers` / `roomCountUpdated` — Real-time online presence updates
- `disconnect` — Multi-tab aware cleanup

---

## Deployment (MongoDB Atlas + Render + Vercel)

1. **Database (MongoDB Atlas)**:
   - Create a free M0 cluster, create a database user, allow network access (`0.0.0.0/0`), and copy your `MONGODB_URI`.
2. **Backend (`/server` on Render)**:
   - Create a **Web Service** (or use `server/render.yaml`) with Build Command `npm install`, Start Command `npm start`, and Health Check Path `/api/health`.
   - Set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN` (your Vercel URL).
3. **Frontend (`/client` on Vercel)**:
   - Import `/client` into Vercel (Create React App preset: `npm run build`, output `build`; `client/vercel.json` handles SPA rewrites).
   - Set `REACT_APP_API_URL` and `REACT_APP_SOCKET_URL` to your Render URL, then deploy.
4. **Update CORS**:
   - Ensure `CLIENT_ORIGIN` on Render matches your live Vercel URL (e.g., `https://3-w-real-time-chat-app.vercel.app`).

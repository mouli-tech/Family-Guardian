# Family Spending Guardian

## What is this?
A mobile app that intercepts e-commerce purchases (Flipkart/Amazon) and requires family approval before checkout. Mom uses a custom webview browser instead of native apps. When she clicks "Buy Now", the checkout is paused and approval notifications are sent to family approvers (you + brother). Only on approval does the checkout page unlock.

## Architecture Overview

### Frontend (React Native)
- **Shopper App** (Mom's phone): Custom webview loading Flipkart/Amazon mobile sites. JavaScript injection intercepts checkout URLs (`flipkart.com/checkout`, `amazon.in/gp/buy`), scrapes product details (name, price, image) from DOM, and sends approval requests via API. Shows "waiting for approval" screen with real-time WebSocket updates.
- **Approver App** (Your/brother's phone): Receives push notifications with product details + approve/reject action buttons. Shows pending queue, request detail with budget insights, and approval history.
- **Shared**: Dark/light theme system with animated celestial transitions (moon/sun rise with particle effects). Premium glass-morphic UI with Playfair Display + Inter + JetBrains Mono typography.

### Backend (Python FastAPI)
- **API Gateway**: FastAPI server with middleware stack (rate limiting, CORS, logging), JWT auth middleware, route dispatcher, and WebSocket hub at `/ws/approvals`.
- **Approval Engine**: State machine (PENDING → APPROVED/REJECTED/TIMED_OUT). Validates + enriches product data, fans out to approvers via FCM + WebSocket, supports `ANY_ONE_APPROVES` and `ALL_MUST_APPROVE` policies. Background job for timeout (default 30min, configurable).
- **Auth Service**: Phone OTP login via Firebase Auth/Twilio. JWT tokens (access 15min + refresh 7d). Device registration with FCM tokens. Role assignment (shopper/approver).
- **Family Service**: Family group CRUD, 6-digit invite codes (24h expiry), member management, configurable settings (approval policy, timeout, auto-approve threshold, daily spending limit).
- **Notification Service**: Dual-channel delivery (FCM push + WebSocket). Template renderer for consistent product cards across channels. Delivery tracker with 3x retry + exponential backoff. Connection manager with heartbeat + reconnect.

### Data Layer
- **PostgreSQL**: Users, families, family_members, family_settings, devices, approval_requests, approval_responses
- **Redis**: Active WebSocket sessions, pending approvals cache (TTL = family timeout), rate limiting counters

### Key API Endpoints
```
POST /api/approval/request     - Create purchase approval request
POST /api/approval/respond     - Submit approve/reject decision
GET  /api/approval/history     - List past requests with status
GET  /api/approval/pending     - Approver's pending queue

POST /api/auth/register        - Create account (phone + OTP)
POST /api/auth/login           - Returns JWT
POST /api/auth/refresh         - Refresh expired token

POST /api/family/create        - Create family group
POST /api/family/invite        - Generate invite code
POST /api/family/join          - Join with invite code
GET  /api/family/members       - List members + roles
```

## Design System
- **Dark mode**: #09090b background, glass-morphic cards (rgba white 3% + blur), amber/orange brand accent, violet for approver identity
- **Light mode**: #f7f6f3 warm off-white, translucent white cards, deeper saturated accents (#cc5500 amber, #7c5cbf violet)
- **Theme toggle**: Sun/moon icon top-right with celestial animation (moon rise with stars for dark, sun rise with golden particles for light, 1.4s duration with shimmer line)
- **Typography**: Playfair Display (serif headlines), Inter (UI), JetBrains Mono (code/URLs)
- **Color tokens**: 60+ theme tokens for comprehensive dark/light adaptation

## UI Preview
The file `ui-preview.jsx` contains a 700-line interactive React prototype showing both phones side-by-side with the full approval flow. Use this as the design reference.

## Tech Stack
- Frontend: React Native (Expo)
- Backend: Python FastAPI
- Database: PostgreSQL + Redis
- Push Notifications: Firebase Cloud Messaging (FCM)
- Auth: Firebase Auth (phone OTP) + custom JWT
- Real-time: WebSocket (fastapi-websockets)
- Deployment: Docker + any cloud provider

## Dev Commands
```bash
# Backend
cd backend && pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend
cd mobile && npx expo start
```

## Project Structure
```
family-guardian/
├── CLAUDE.md                    # This file
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app + middleware
│   │   ├── config.py            # Settings + env vars
│   │   ├── models/              # SQLAlchemy models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routers/
│   │   │   ├── auth.py          # Auth endpoints
│   │   │   ├── approval.py      # Approval endpoints
│   │   │   └── family.py        # Family management
│   │   ├── services/
│   │   │   ├── approval_engine.py
│   │   │   ├── notification.py
│   │   │   └── auth.py
│   │   ├── websocket/
│   │   │   └── hub.py           # WebSocket connection manager
│   │   └── db/
│   │       ├── database.py      # DB session
│   │       └── redis.py         # Redis client
│   ├── requirements.txt
│   ├── Dockerfile
│   └── alembic/                 # DB migrations
├── mobile/
│   ├── app/                     # Expo Router screens
│   ├── components/
│   │   ├── ShopperWebView.tsx   # Webview with JS injection
│   │   ├── ApprovalCard.tsx
│   │   ├── ThemeToggle.tsx      # Animated sun/moon toggle
│   │   └── CelestialAnimation.tsx
│   ├── hooks/
│   │   ├── useWebSocket.ts
│   │   └── useTheme.ts
│   ├── theme/
│   │   ├── dark.ts
│   │   └── light.ts
│   ├── services/
│   │   ├── api.ts
│   │   └── notifications.ts
│   └── package.json
└── docker-compose.yml
```

## Current Status
- Architecture: COMPLETE (designed and documented)
- UI/UX Preview: COMPLETE (interactive prototype with dark/light theme)
- Backend Implementation: NOT STARTED
- Mobile App: NOT STARTED

## Priority
Start with the backend — get the API + approval engine + WebSocket hub working first, then build the mobile app against it.

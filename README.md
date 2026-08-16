# LitLens - Frontend

LitLens is an AI-powered Research Literature Assistant. This repository contains the Next.js frontend, providing a sleek, ChatGPT-style interface for users to upload research papers and chat with them using a RAG (Retrieval-Augmented Generation) pipeline.

## Core Technologies
- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS
- **Components:** Shadcn UI (Radix Primitives)
- **Icons:** Lucide React
- **API Client:** Axios (with JWT interceptors)

## Key Features
- **ChatGPT-Style Interface:** A beautiful, full-bleed chat layout with an expanding textarea, auto-scrolling message threads, and clear visual hierarchy.
- **Authentication & Demo Mode:** Full JWT authentication integration. Includes a frictionless "Demo Account" button that automatically provisions isolated, temporary backend workspaces for recruiters testing the app.
- **Responsive Design:** Fully responsive sidebar and chat interface that adapts seamlessly to desktop, tablet, and mobile screens.
- **Real-time UX:** Loading spinners, fluid transitions, and clear error boundaries ensure a premium feel while the backend AI crunches vectors.

## Local Setup & How to Run

### 1. Prerequisites
- Node.js (v18+)
- The LitLens Backend must be running on `http://localhost:8000` (or configured via environment variables).

### 2. Environment Variables
Create a `.env.local` file in this `frontend/` directory (do not commit it!) to point the frontend to your backend API:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### 3. Installation
Install the required dependencies via npm:
```bash
npm install
```

### 4. Run the Development Server
Start the Next.js local development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

### 5. Build for Production
To test the optimized production build locally:
```bash
npm run build
npm run start
```

## Architecture Notes
- The Axios client in `lib/api.ts` automatically attaches the JWT Bearer token to all outbound requests and handles `401 Unauthorized` responses by gracefully redirecting the user to the login screen.
- When clicking "Continue with Demo Account", the frontend randomly generates a unique user string to guarantee isolated backend sessions without polluting the database.

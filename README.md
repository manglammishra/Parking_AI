# ParkPilot AI — Autonomous Smart Parking Agent

An AI-powered Smart Parking Management System built with the **MERN stack** and **Google Gemini Function Calling (`@google/genai`)**. Rather than acting as a passive chatbot, the AI agent observes parking state, selects validated backend tools, executes atomic MongoDB operations, verifies results, and autonomously reallocates reservations when conflicts occur.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS v4, Lucide React, Axios
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB Atlas
- **AI Agent:** Google GenAI SDK (`@google/genai`) with native function calling

## Architecture

```text
User → React Dashboard → Express API → Gemini AI Agent → Tool Selection
  → Validated Backend Tool Execution → MongoDB (Atomic Updates)
  → Tool Result → Gemini Response → Dashboard & Activity Logs Update
```

### Agent Cycle
`Observe → Understand → Decide → Act → Verify → Adapt`

## Running Locally

### 1. Backend
```bash
cd backend
npm install
# Configure backend/.env with MONGODB_URI, GEMINI_API_KEY, PORT=5001
npm run seed   # Seeds 24 parking slots
npm run dev    # Starts Express server on http://localhost:5001
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev    # Starts Vite dev server on http://localhost:5173
```

## Key Features

- **24 Virtual Parking Slots:** Cars (Rows A & B, D4-D6), Bikes (Row C), and EV Charging (D1-D3).
- **AI Agent with Real Tool Execution:** Calls `getAvailableSlots`, `getParkingStatus`, `findBestSlot`, `reserveSlot`, `releaseSlot`, `checkSlotStatus`, `getActiveReservations`, and `reallocateSlot`.
- **Atomic Reservations:** Uses `findOneAndUpdate` to prevent double-booking.
- **Autonomous Reallocation:** Clicking **Simulate Conflict** (or clicking a reserved slot) marks it occupied; the backend automatically detects the conflict, compares compatible alternatives, reallocates the reservation, logs every step, and notifies the user.
- **Live Agent Activity Logs:** Displays tool calls, target slot IDs, and decision summaries.
# Parking_AI

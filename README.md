# Kanban Board

A full-stack Kanban board application built with React, TypeScript, Express and MongoDB.

## Features

- Create boards without authentication
- Open a board using a unique public board ID
- Rename and delete boards
- Create, edit and delete cards
- Three columns:
  - To Do
  - In Progress
  - Done
- Drag and drop cards between columns
- Reorder cards inside a column
- Card positions are persisted in the database
- Responsive layout

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Zustand
- dnd-kit
- CSS
- ESLint
- Prettier

### Backend

- Node.js
- Express
- TypeScript
- MongoDB
- Mongoose
- Vitest
- Supertest
- ESLint
- Prettier

## Project Structure

```text
kanban-board/
├── frontend/
├── backend/
└── README.md
```

## Getting Started

### Backend

```bash
cd backend
npm install
npm run dev
```

Create a `.env` file inside the `backend` directory:

```env
MONGODB_URI=your_mongodb_connection_string
```

The backend runs locally on:

```text
http://localhost:3001
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

For local development, the frontend uses:

```env
VITE_API_URL=http://localhost:3001
```

## Testing

Backend API tests are implemented with Vitest and Supertest.

```bash
cd backend
npm test
```

## Code Quality

Both frontend and backend use ESLint and Prettier.

Frontend:

```bash
cd frontend
npm run lint
```

Backend:

```bash
cd backend
npx eslint .
```

## Deployment

- Frontend: https://kanban-board-xi-teal.vercel.app/
- Backend API: https://kanban-board-api-u5ak.onrender.com/
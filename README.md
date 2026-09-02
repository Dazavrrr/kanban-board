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
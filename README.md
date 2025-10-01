# Feedback Survey App

React frontend with an Express + SQLite backend to collect feedback. Answers are stored per unique session and support adding new questions without code changes.

## Architecture

- Frontend: React (CRA). Questions are defined in `src/data/questions.js`.
- Backend: Node/Express with SQLite DB at `backend/survey.db`.
- Data model:
  - `kiosk_responses`: legacy JSON blob of a whole submission (kept for compatibility).
  - `responses`: one row per submission (session + timestamp).
  - `answers`: one row per question answer, linked to `responses`.

## Prerequisites

- Node 18+
- npm 8+

## Setup & Run (Development)

1. Install dependencies (from project root):
   - `npm install`
2. Start backend (in a second terminal):
   - `node backend/server.js`
   - Runs on `http://localhost:3001`. DB file path is printed on start.
3. Start frontend:
   - `npm start`
   - Opens `http://localhost:3000`. A proxy is configured to the backend.

## Adding/Editing Questions

Edit `src/data/questions.js`. The UI and storage adjust automatically.
- Supported types: `rating` (with `min`/`max`) and `text`.

## API

- `POST /api/submit`
  - Request body:
    ```json
    {
      "sessionId": "string",
      "timestamp": "ISO-8601 string",
      "answers": {
        "q1": { "questionId": "q1", "answer": 5, "timestamp": "...", "sessionId": "..." },
        "q5": { "questionId": "q5", "answer": "text...", "timestamp": "...", "sessionId": "..." }
      }
    }
    ```
  - Behavior: stores in `kiosk_responses` and normalized `responses`/`answers` tables.

- `GET /api/results`
  - Returns rating aggregates per question and up to 20 most recent text feedback entries.
  - Example response:
    ```json
    {
      "ratings": [{ "question_id": "q1", "count": 12, "avg": 4.6, "min": 2, "max": 5 }],
      "texts": [{ "question_id": "q5", "text": "great service", "timestamp": "2025-10-01T12:34:56.000Z" }]
    }
    ```

## Inspecting the Database (Windows)

DB file is `backend/survey.db`.

- With SQLite CLI (install via `winget install SQLite.sqlite` or `choco install sqlite`):
  - `sqlite3 .\backend\survey.db ".tables"`
  - `sqlite3 .\backend\survey.db "SELECT COUNT(*) FROM kiosk_responses;"`
  - `sqlite3 .\backend\survey.db "SELECT COUNT(*) FROM responses;"`
  - `sqlite3 .\backend\survey.db "SELECT question_id, COUNT(*) cnt, ROUND(AVG(numeric_value),2) avg FROM answers WHERE numeric_value IS NOT NULL GROUP BY question_id;"`

- With Node one-liner:
  - `node -e "const sqlite=require('sqlite');const sqlite3=require('sqlite3');(async()=>{const db=await sqlite.open({filename:'backend/survey.db',driver:sqlite3.Database});console.log(await db.all('SELECT * FROM responses ORDER BY id DESC LIMIT 5'));process.exit(0);})()"`

## Production Notes

- Serve the built frontend and API from the same origin or configure CORS accordingly.
- The CRA dev proxy is for development only.
- Ensure `backend/server.js` has write access to `backend/survey.db` on the server.

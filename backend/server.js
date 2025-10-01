const express = require('express');
const sqlite = require('sqlite');
const sqlite3 = require('sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, 'survey.db');

let db;
app.use(cors());
app.use(express.json());

async function initializeDatabase() {
    try {
        db = await sqlite.open({
            filename: DB_PATH,
            driver: sqlite3.Database
        });

        const createLegacyTable = `
            CREATE TABLE IF NOT EXISTS kiosk_responses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                answers TEXT NOT NULL
            );
        `;
        await db.run(createLegacyTable);

        const createResponsesTable = `
            CREATE TABLE IF NOT EXISTS responses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                timestamp TEXT NOT NULL
            );
        `;
        await db.run(createResponsesTable);

        const createAnswersTable = `
            CREATE TABLE IF NOT EXISTS answers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                response_id INTEGER NOT NULL,
                question_id TEXT NOT NULL,
                numeric_value REAL,
                text_value TEXT,
                FOREIGN KEY(response_id) REFERENCES responses(id) ON DELETE CASCADE
            );
        `;
        await db.run(createAnswersTable);
        console.log('SQLite Database and table initialized successfully.');

    } catch (error) {
        console.error('Failed to initialize database:', error);
        process.exit(1);
    }
}
async function backfillLegacyIfNeeded() {
    try {
        const existingNormalized = await db.get(`SELECT COUNT(*) AS cnt FROM responses`);
        if (existingNormalized && existingNormalized.cnt > 0) {
            return;
        }

        const legacyRows = await db.all(`SELECT id, session_id, timestamp, answers FROM kiosk_responses`);
        if (!legacyRows || legacyRows.length === 0) {
            return;
        }

        console.log(`Backfilling ${legacyRows.length} legacy responses...`);
        for (const row of legacyRows) {
            const { session_id, timestamp, answers } = row;
            const result = await db.run(
                `INSERT INTO responses (session_id, timestamp) VALUES (?, ?)`,
                [session_id, timestamp]
            );
            const responseId = result.lastID;

            let parsed;
            try {
                parsed = JSON.parse(answers || '{}');
            } catch (_) {
                parsed = {};
            }

            for (const key of Object.keys(parsed)) {
                const entry = parsed[key] || {};
                const questionId = entry.questionId || key;
                const value = entry.answer;
                const isNumber = typeof value === 'number';
                await db.run(
                    `INSERT INTO answers (response_id, question_id, numeric_value, text_value) VALUES (?, ?, ?, ?)` ,
                    [responseId, questionId, isNumber ? value : null, isNumber ? null : (value ?? null)]
                );
            }
        }
        console.log('Backfill completed.');
    } catch (error) {
        console.error('Backfill failed:', error);
    }
}
app.post('/api/submit', async (req, res) => {
    const { sessionId, answers, timestamp } = req.body;

    if (!sessionId || !answers) {
        return res.status(400).json({ message: 'Missing session ID or answers.' });
    }

    try {
        const legacySql = `INSERT INTO kiosk_responses (session_id, timestamp, answers) VALUES (?, ?, ?);`;
        const answersJson = JSON.stringify(answers);
        await db.run(legacySql, [sessionId, timestamp, answersJson]);

        const result = await db.run(
            `INSERT INTO responses (session_id, timestamp) VALUES (?, ?)`,
            [sessionId, timestamp || new Date().toISOString()]
        );
        const responseId = result.lastID;

        const entries = Object.values(answers || {});
        for (const entry of entries) {
            if (!entry) continue;
            const questionId = entry.questionId;
            const value = entry.answer;
            const isNumber = typeof value === 'number';
            await db.run(
                `INSERT INTO answers (response_id, question_id, numeric_value, text_value) VALUES (?, ?, ?, ?)` ,
                [responseId, questionId, isNumber ? value : null, isNumber ? null : (value ?? null)]
            );
        }

        res.status(200).json({ message: 'Response saved successfully.' });

    } catch (error) {
        console.error('Database insertion error:', error);
        res.status(500).json({ message: 'Internal server error while saving data.' });
    }
});
app.get('/api/results', async (_req, res) => {
    try {
        const ratingStats = await db.all(`
            SELECT 
                question_id,
                COUNT(numeric_value) AS count,
                AVG(numeric_value) AS avg,
                MIN(numeric_value) AS min,
                MAX(numeric_value) AS max
            FROM answers
            WHERE numeric_value IS NOT NULL
            GROUP BY question_id
            ORDER BY question_id ASC;
        `);

        const recentTexts = await db.all(`
            SELECT 
                a.question_id,
                a.text_value AS text,
                r.timestamp
            FROM answers a
            JOIN responses r ON r.id = a.response_id
            WHERE a.text_value IS NOT NULL AND TRIM(a.text_value) <> ''
            ORDER BY r.timestamp DESC
            LIMIT 20;
        `);

        res.json({ ratings: ratingStats, texts: recentTexts });
    } catch (error) {
        console.error('Failed to fetch results:', error);
        res.status(500).json({ message: 'Internal server error while fetching results.' });
    }
});
initializeDatabase().then(async () => {
    await backfillLegacyIfNeeded();
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log(`Database file stored at: ${DB_PATH}`);
    });
});

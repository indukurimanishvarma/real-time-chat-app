require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path'); // It's good practice to use the path module
const mysql = require('mysql2/promise');
const { Server } = require('socket.io');


const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });


const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());
app.use(express.static('public'));


// <<< START: THIS IS THE FIX >>>
// This route serves your main HTML file to the browser
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});
// <<< END: THIS IS THE FIX >>>


let db;
(async function initDB() {
    try {
        db = await mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '', // Use your new password here
            database: process.env.DB_NAME || 'chatdb',
            waitForConnections: true,
            connectionLimit: 10
        });
        console.log('Database connection pool created.');
    } catch (err) {
        console.error('Failed to create database connection pool:', err);
    }
})();


// HTTP: fetch recent messages
app.get('/api/messages', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM messages ORDER BY created_at ASC LIMIT 500');
        res.json(rows);
    } catch (err) {
        console.error('DB query error:', err);
        res.status(500).json({ error: 'DB error' });
    }
});


// HTTP: post a new message (also broadcast via socket)
app.post('/api/messages', async (req, res) => {
    try {
        const { sender_name, content, is_anonymous } = req.body;
        const name = sender_name || 'Anonymous';
        const anon = is_anonymous ? 1 : 0;
        const [result] = await db.execute(
            'INSERT INTO messages (sender_name, content, is_anonymous) VALUES (?, ?, ?)',
            [name, content, anon]
        );
        const [rows] = await db.query('SELECT * FROM messages WHERE id = ?', [result.insertId]);
        const message = rows[0];
        io.emit('new_message', message);
        res.status(201).json(message);
    } catch (err) {
        console.error('DB insert error:', err);
        res.status(500).json({ error: 'DB insert error' });
    }
});


// Socket.IO: for realtime push
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});


server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL, methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use((req, res, next) => {
    req.io = io;
    next();
});

io.on('connection', (socket) => {
    socket.on('joinUserRoom', (userId) => {
        socket.join(`user_${userId}`);
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

server.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});

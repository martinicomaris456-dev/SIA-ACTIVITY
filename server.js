
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const db = require('./db');
const { publisher, subscriber } = require('./config/redis');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const announcementRoutes = require('./routes/announcementRoutes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: '*'
    }
});

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/announcements', announcementRoutes);

app.get('/', (req, res) => {
    res.send('SIA Activity 4 Server is Running!');
});

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('A user disconnected:', socket.id);
    });
});

app.set('io', io);
app.set('redisPublisher', publisher);

const PORT = process.env.PORT || 3000;
async function startRedis() {
    await publisher.connect();
    await subscriber.connect();

    console.log('Redis Publisher Connected!');
    console.log('Redis Subscriber Connected!');

    await subscriber.subscribe('announcements', (message) => {
    console.log('New Announcement Received:', message);

    const announcement = JSON.parse(message);
    io.emit('newAnnouncement', announcement);
});
}
startRedis()
    .then(() => {
        server.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Redis connection failed:', err.message);
    });
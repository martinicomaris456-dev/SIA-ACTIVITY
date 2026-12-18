const { io } = require('socket.io-client');

const socket = io('http://localhost:3000');

socket.on('connect', () => {
    console.log('SOCKET CONNECTED:', socket.id);
});

socket.on('newAnnouncement', (data) => {
    console.log('LIVE ANNOUNCEMENT RECEIVED:', data);

    socket.close();
    process.exit(0);
});

socket.on('connect_error', (err) => {
    console.log('Connection Error:', err.message);
});

setTimeout(() => {
    console.log('No announcement received within 30 seconds.');
    socket.close();
    process.exit(1);
}, 30000);
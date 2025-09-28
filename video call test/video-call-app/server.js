// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');  // Import cors

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',   // Allow all origins
    }
});

// Apply CORS middleware
app.use(cors());

// Track users by their socket IDs and usernames
const users = {};

io.on('connection', (socket) => {
    console.log('A user connected', socket.id);

    // Store the username of the connected user
    socket.on('register', (username) => {
        users[username] = socket.id;
        console.log(`${username} has joined`);
    });

    // Handle an offer
    socket.on('offer', ({ offer, targetUsername }) => {
        console.log('Received offer', offer, 'from', targetUsername);
        const targetSocketId = users[targetUsername];
        console.log('Target socket ID:', targetSocketId);
        if (targetSocketId) {
            io.to(targetSocketId).emit('offer', { offer, sender: socket.id });
        }
    });

    // Handle an answer
    socket.on('answer', ({ answer, sender }) => {
        io.to(sender).emit('answer', answer);
    });

    // Handle ICE candidates
    socket.on('ice-candidate', ({ candidate, targetUsername }) => {
        const targetSocketId = users[targetUsername];
        if (targetSocketId) {
            io.to(targetSocketId).emit('ice-candidate', candidate);
        }
    });

    // Handle disconnects
    socket.on('disconnect', () => {
        const username = Object.keys(users).find((key) => users[key] === socket.id);
        if (username) {
            delete users[username];
            console.log(`${username} disconnected`);
        }
    });
});

// Start the server
server.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});

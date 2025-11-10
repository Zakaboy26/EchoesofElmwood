const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const socketIo = require('socket.io');
const dotenv = require('dotenv');
const cors = require('cors');
const userRoutes = require('./routes/user');
const gameRoutes = require('./routes/game');
const adminRoutes = require('./routes/admin');
const scoreRoutes = require('./routes/scoreRoutes');
const { initializeSocket } = require('./socket');
const jwt = require('jsonwebtoken');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const packageJson = require('./package.json');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

// function to format a Date object into separate date and time strings.
const formatDateTime = (date) => {
    const optionsDate = { year: 'numeric', month: '2-digit', day: '2-digit' };
    const optionsTime = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
    const formattedDate = date.toLocaleDateString('en-GB', optionsDate); // Format as DD/MM/YYYY
    const formattedTime = date.toLocaleTimeString('en-GB', optionsTime); // Format as HH:MM:SS
    return { date: formattedDate, time: formattedTime };
};

const serverStartTime = formatDateTime(new Date());

const accessLogStream = fs.createWriteStream(
    path.join(__dirname, 'access.log'),
    { flags: 'a' }
);

morgan.token('remote-addr', (req) => req.ip || 'unknown'); // Add client IP
morgan.token('user-agent', (req) => req.headers['user-agent'] || 'unknown'); // Add User-Agent

app.use(
    morgan(
        '[:date[clf]] | :method :url | Status: :status | Size: :res[content-length]b | Time: :response-time ms | IP: :remote-addr | Agent: :user-agent\n',
        { stream: accessLogStream }
    )
);
// Initialize socket handlers (only here)
initializeSocket(io);

// Endpoint to check server status and version information
app.get('/health', (req, res) => {
    const reportTime = formatDateTime(new Date());

    res.setHeader('Content-Type', 'text/plain');
    res.send(
        `Status: UP\nVersion: ${packageJson.version}\nServer up since: ${serverStartTime.date} at ${serverStartTime.time}\nThis report is active on: ${reportTime.date} at ${reportTime.time}`
    );
});

// Endpoint to check if the server and database are ready for handling requests.
app.get('/readiness', (req, res) => {
    const dbState = mongoose.connection.readyState;
    const dbStatus = {
        0: 'DISCONNECTED',
        1: 'CONNECTED',
        2: 'CONNECTING',
        3: 'DISCONNECTING'
    };

    const statusText = dbState === 1 ? 'READY' : 'NOT_READY';
    const reportTime = formatDateTime(new Date());

    res.setHeader('Content-Type', 'text/plain');
    res.status(dbState === 1 ? 200 : 503).send(
        `Status: ${statusText}\nDatabase Status: ${dbStatus[dbState]}\nServer up since: ${serverStartTime.date} at ${serverStartTime.time}\nThis report is active on: ${reportTime.date} at ${reportTime.time}`
    );
});

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

app.use(cors());
app.use(express.json());

app.use('/api/user', userRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/scoreboard', scoreRoutes);

app.use('/api/scoreboard', (req, res, next) => {
    console.log(`Scoreboard endpoint hit: ${req.method} ${req.originalUrl}`);
    next();
});

const authenticateToken = (req, res, next) => {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        req.isAdmin = decoded.isAdmin;
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Invalid token' });
    }
};

const adminAuth = (req, res, next) => {
    if (!req.isAdmin) {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

app.get('/api/protected', authenticateToken, (req, res) => {
    res.json({ message: 'Access granted to protected route' });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Server Error');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = { io };
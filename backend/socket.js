const GameData = require('./models/GameData');

const initializeSocket = (io) => {
    const metricsCache = new Map();

    io.on('connection', async (socket) => {
        console.log('New client connected');

        socket.on('request-metrics-update', async () => {
            try {
                // Check cache first
                if (metricsCache.has('metrics')) {
                    console.log('Sending cached metrics');
                    socket.emit('metrics-update', metricsCache.get('metrics'));
                    return;
                }

                const metrics = {
                    locationData: [
                        { locationName: 'Main Hall', visitCount: 150, timeSpent: 3600 },
                        { locationName: 'Library', visitCount: 89, timeSpent: 2400 },
                        { locationName: 'Garden', visitCount: 120, timeSpent: 1800 },
                        { locationName: 'Basement', visitCount: 45, timeSpent: 900 },
                        { locationName: 'Attic', visitCount: 67, timeSpent: 1200 }
                    ],
                    commandData: [
                        { command: 'look', useCount: 234 },
                        { command: 'take', useCount: 145 },
                        { command: 'use', useCount: 89 },
                        { command: 'talk', useCount: 167 },
                        { command: 'inventory', useCount: 78 }
                    ],
                    audioData: [
                        { audioId: 'footsteps', playCount: 345, totalDuration: 1200 },
                        { audioId: 'door_creak', playCount: 123, totalDuration: 600 },
                        { audioId: 'thunder', playCount: 89, totalDuration: 450 },
                        { audioId: 'whispers', playCount: 234, totalDuration: 890 },
                        { audioId: 'music_box', playCount: 167, totalDuration: 780 }
                    ],
                    totalPlayTime: 14400,
                    activeUsers: 25,
                    commandsIssued: 713,
                    audioPlays: 958
                };

                // Cache the metrics
                metricsCache.set('metrics', metrics);

                console.log('Sending fresh metrics');
                socket.emit('metrics-update', metrics);
            } catch (error) {
                console.error('Error fetching metrics:', error);
            }
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected');
        });
    });
};

module.exports = { initializeSocket };
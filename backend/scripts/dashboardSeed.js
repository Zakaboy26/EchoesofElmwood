const mongoose = require('mongoose');
const GameData = require('../models/GameData');
require('dotenv').config();

const seedData = [];
const userIds = Array.from({ length: 25 }, () => new mongoose.Types.ObjectId());

// Exactly copy the dummy data structure
const targetData = {
    locations: [
        { name: 'Main Hall', visits: 150, time: 3600 },
        { name: 'Library', visits: 89, time: 2400 },
        { name: 'Garden', visits: 120, time: 1800 },
        { name: 'Basement', visits: 45, time: 900 },
        { name: 'Attic', visits: 67, time: 1200 }
    ],
    commands: [
        { name: 'look', count: 234 },
        { name: 'take', count: 145 },
        { name: 'use', count: 89 },
        { name: 'talk', count: 167 },
        { name: 'inventory', count: 78 }
    ],
    audio: [
        { name: 'footsteps', count: 345, duration: 1200 },
        { name: 'door_creak', count: 123, duration: 600 },
        { name: 'thunder', count: 89, duration: 450 },
        { name: 'whispers', count: 234, duration: 890 },
        { name: 'music_box', count: 167, duration: 780 }
    ]
};

// Create records for each location visit
targetData.locations.forEach(loc => {
    for (let i = 0; i < loc.visits; i++) {
        seedData.push({
            userId: userIds[Math.floor(Math.random() * userIds.length)],
            location: loc.name,
            timestamp: new Date(),
            playDuration: Math.floor(loc.time / loc.visits)
        });
    }
});

// Create records for each command use
targetData.commands.forEach(cmd => {
    for (let i = 0; i < cmd.count; i++) {
        seedData.push({
            userId: userIds[Math.floor(Math.random() * userIds.length)],
            location: targetData.locations[Math.floor(Math.random() * targetData.locations.length)].name,
            command: cmd.name,
            timestamp: new Date(),
            playDuration: 60
        });
    }
});

// Create records for each audio play
targetData.audio.forEach(audio => {
    for (let i = 0; i < audio.count; i++) {
        seedData.push({
            userId: userIds[Math.floor(Math.random() * userIds.length)],
            location: targetData.locations[Math.floor(Math.random() * targetData.locations.length)].name,
            audioPlayed: audio.name,
            timestamp: new Date(),
            playDuration: Math.floor(audio.duration / audio.count)
        });
    }
});

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        await GameData.deleteMany({});
        console.log('Cleared existing data');

        await GameData.insertMany(seedData);
        console.log('Database seeded successfully');

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
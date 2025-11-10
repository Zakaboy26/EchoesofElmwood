const mongoose = require('mongoose');

const gameProgressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    lastPlayedEpisode: {
        type: Number,
        default: 1
    },
    episodeNumber: {
        type: Number,
        default: 1
    },
    currentScene: {
        type: String,
        default: 'initial'
    },
    choices: [{
        sceneId: String,
        choiceMade: String,
        timestamp: {
            type: Date,
            default: Date.now
        }
    }],
    settings: {
        volume: {
            type: Number,
            default: 1.0
        },
        subtitles: {
            type: Boolean,
            default: true
        },
        speechSpeed: {
            type: Number,
            default: 1.0
        }
    },
    metrics: {
        timeSpent: {
            type: Number,
            default: 0
        },
        commandsUsed: {
            type: Map,
            of: Number,
            default: {}
        },
        audioPlayed: [{
            audioId: String,
            count: Number,
            lastPlayed: Date
        }],
        locationsVisited: [{
            scene: String,
            timeSpent: Number,
            lastVisited: Date
        }]
    }
});

module.exports = mongoose.model('GameProgress', gameProgressSchema);
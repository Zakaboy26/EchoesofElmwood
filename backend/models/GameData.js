const mongoose = require('mongoose');

const locationMetricsSchema = new mongoose.Schema({
    locationName: {
        type: String,
        required: true
    },
    timeSpent: {
        type: Number,
        default: 0
    },
    visitCount: {
        type: Number,
        default: 0
    },
    lastVisited: {
        type: Date,
        default: Date.now
    }
});

const audioMetricsSchema = new mongoose.Schema({
    audioId: {
        type: String,
        required: true
    },
    playCount: {
        type: Number,
        default: 0
    },
    totalDuration: {
        type: Number,
        default: 0
    }
});

const commandMetricsSchema = new mongoose.Schema({
    command: {
        type: String,
        required: true
    },
    useCount: {
        type: Number,
        default: 0
    },
    lastUsed: {
        type: Date,
        default: Date.now
    }
});

const gameDataSchema = new mongoose.Schema({
    // Existing fields
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    currentLocation: String,
    inventory: [String],
    gameProgress: Number,

    // New metrics fields
    sessionMetrics: {
        startTime: {
            type: Date,
            default: Date.now
        },
        endTime: Date,
        totalPlayTime: {
            type: Number,
            default: 0
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },

    locationMetrics: [locationMetricsSchema],
    audioMetrics: [audioMetricsSchema],
    commandMetrics: [commandMetricsSchema],

    // Analytics fields
    lastSaved: {
        type: Date,
        default: Date.now
    },
    totalSessions: {
        type: Number,
        default: 1
    },
    achievements: [{
        name: String,
        unlockedAt: Date
    }]
}, {
    timestamps: true
});

// Middleware to update metrics before saving
gameDataSchema.pre('save', async function(next) {
    if (this.isModified('currentLocation')) {
        const location = this.locationMetrics.find(
            l => l.locationName === this.currentLocation
        );

        if (location) {
            location.visitCount += 1;
            location.lastVisited = new Date();
        } else {
            this.locationMetrics.push({
                locationName: this.currentLocation,
                visitCount: 1
            });
        }
    }
    next();
});

// Methods for updating metrics
gameDataSchema.methods.updatePlayTime = function() {
    const currentTime = new Date();
    const sessionStart = this.sessionMetrics.startTime;
    this.sessionMetrics.totalPlayTime +=
        (currentTime - sessionStart) / 1000; // Convert to seconds
    this.sessionMetrics.startTime = currentTime;
    return this.save();
};

gameDataSchema.methods.recordAudioPlay = async function(audioId, duration) {
    const audioMetric = this.audioMetrics.find(a => a.audioId === audioId);
    if (audioMetric) {
        audioMetric.playCount += 1;
        audioMetric.totalDuration += duration;
    } else {
        this.audioMetrics.push({
            audioId,
            playCount: 1,
            totalDuration: duration
        });
    }
    return this.save();
};

gameDataSchema.methods.recordCommand = async function(commandName) {
    const command = this.commandMetrics.find(c => c.command === commandName);
    if (command) {
        command.useCount += 1;
        command.lastUsed = new Date();
    } else {
        this.commandMetrics.push({
            command: commandName,
            useCount: 1
        });
    }
    return this.save();
};

// Static method for analytics
gameDataSchema.statics.getAggregatedMetrics = async function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                totalPlayTime: { $sum: '$sessionMetrics.totalPlayTime' },
                averagePlayTime: { $avg: '$sessionMetrics.totalPlayTime' },
                totalSessions: { $sum: '$totalSessions' },
                locationData: { $push: '$locationMetrics' },
                audioData: { $push: '$audioMetrics' },
                commandData: { $push: '$commandMetrics' }
            }
        }
    ]);
};

const GameData = mongoose.model('GameData', gameDataSchema);
module.exports = GameData;
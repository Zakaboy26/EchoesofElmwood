const express = require('express');
const router = express.Router();
const GameProgress = require('../models/GameProgress');
const GameData = require('../models/GameData');

// Get game progress
router.get('/progress', async (req, res) => {
    try {
        const { userId, episodeNumber } = req.query;  // Add episodeNumber to query
        const progress = await GameProgress.findOne({
            userId,
            episodeNumber: Number(episodeNumber) // Find progress for specific episode
        });

        if (!progress) {
            const newProgress = new GameProgress({
                userId,
                episodeNumber: Number(episodeNumber),
                currentScene: 'initial',
                choices: [],
                metrics: {
                    timeSpent: 0,
                    commandsUsed: new Map(),
                    audioPlayed: [],
                    locationsVisited: []
                }
            });
            await newProgress.save();
            return res.json(newProgress);
        }

        res.json(progress);
    } catch (error) {
        console.error('Error fetching progress:', error);
        res.status(500).json({ error: 'Failed to fetch game progress' });
    }
});

router.post('/progress/save', async (req, res) => {
    try {
        const { userId, episodeNumber, currentScene, choices, settings } = req.body;

        // Update the last played episode for this user
        await GameProgress.updateMany(
            { userId },
            { $set: { lastPlayedEpisode: episodeNumber } }
        );

        let progress = await GameProgress.findOne({
            userId,
            episodeNumber: Number(episodeNumber)
        });

        if (!progress) {
            progress = new GameProgress({
                userId,
                episodeNumber: Number(episodeNumber),
                currentScene: currentScene || 'initial',
                choices: choices || [],
                lastPlayedEpisode: episodeNumber,
                metrics: {
                    timeSpent: 0,
                    commandsUsed: new Map(),
                    audioPlayed: [],
                    locationsVisited: []
                }
            });
        } else {
            progress.currentScene = currentScene;
            progress.lastPlayedEpisode = episodeNumber;
            if (choices) {
                progress.choices.push(...choices);
            }
            if (settings) {
                progress.settings = settings;
            }
        }

        await progress.save();
        res.json({ success: true, message: 'Progress saved successfully' });
    } catch (error) {
        console.error('Save progress error:', error);
        res.status(500).json({ success: false, message: 'Failed to save progress' });
    }
});

router.delete('/progress', async (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({ success: false, message: 'User ID is required' });
        }

        await GameProgress.deleteOne({ userId });
        res.json({ success: true, message: 'Progress reset successfully' });
    } catch (error) {
        console.error('Error resetting progress:', error);
        res.status(500).json({ success: false, message: 'Failed to reset progress', error: error.message });
    }
});

router.get('/lastPlayed', async (req, res) => {
    try {
        const { userId } = req.query;
        const progress = await GameProgress.findOne({ userId }).sort({ lastPlayedEpisode: -1 });

        res.json({
            lastPlayedEpisode: progress ? progress.lastPlayedEpisode : 1
        });
    } catch (error) {
        console.error('Error fetching last played episode:', error);
        res.status(500).json({ error: 'Failed to fetch last played episode' });
    }
});

// Update user settings
router.post('/settings/save', async (req, res) => {
    try {
        const { userId, settings } = req.body;
        let progress = await GameProgress.findOne({ userId });

        if (!progress) {
            progress = new GameProgress({
                userId,
                episodeNumber: 1,
                currentScene: 'initial',
                settings: settings,
                metrics: {
                    timeSpent: 0,
                    commandsUsed: new Map(),
                    audioPlayed: [],
                    locationsVisited: []
                }
            });
        } else {
            progress.settings = settings;
        }

        await progress.save();
        res.json({ success: true, message: 'Settings saved successfully' });
    } catch (error) {
        console.error('Save settings error:', error);
        res.status(500).json({ success: false, message: 'Failed to save settings' });
    }
});

// Fetches user settings
router.get('/settings', async (req, res) => {
    try {
        const userId = req.query.userId;
        if (!userId) {
            return res.status(400).json({ success: false, message: 'User ID is required' });
        }

        const progress = await GameProgress.findOne({ userId });

        if (!progress) {
            return res.json({
                success: true,
                settings: {
                    volume: 1.0,
                    speechSpeed: 1.0,
                    subtitles: true,
                    mainVolume: 50,
                    narrationVolume: 50,
                    isTextToSpeechEnabled: true,
                    isMicMuted: false,
                    isMuted: false
                }
            });
        }

        res.json({
            success: true,
            settings: progress.settings
        });
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({ success: false, message: 'Failed to get settings' });
    }
});

// Analytics route
router.get('/analytics', async (req, res) => {
    try {
        const { userId } = req.query;

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        const progress = await GameProgress.findOne({ userId });

        if (!progress) {
            return res.status(404).json({ error: 'Game progress not found for the user.' });
        }

        const commandMetrics = Array.from(progress.metrics.commandsUsed.entries()).map(([command, count]) => ({
            command,
            count
        }));

        const locationMetrics = progress.metrics.locationsVisited.map(location => ({
            scene: location.scene,
            timeSpent: location.timeSpent,
            lastVisited: location.lastVisited
        }));

        const totalPlayTime = progress.metrics.timeSpent || 0;

        res.json({
            commandMetrics,
            locationMetrics,
            totalPlayTime
        });
    } catch (error) {
        console.error('Error fetching analytics data:', error);
        res.status(500).json({ error: 'Failed to fetch analytics data.' });
    }
});

module.exports = router;
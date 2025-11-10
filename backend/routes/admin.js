const express = require('express');
const router = express.Router();
const GameData = require('../models/GameData');
const adminAuth = require('../middleware/adminAuth');

// Admin authentication middleware
router.use(adminAuth);

// Get real-time dashboard metrics
router.get('/metrics/dashboard', async (req, res) => {
    try {
        const metrics = await GameData.getAggregatedMetrics();
        res.json(metrics[0] || {});
    } catch (error) {
        console.error('Dashboard metrics error:', error);
        res.status(500).json({ message: 'Error fetching dashboard metrics' });
    }
});

// Get location heatmap data
router.get('/metrics/heatmap', async (req, res) => {
    try {
        const heatmapData = await GameData.aggregate([
            { $unwind: '$locationMetrics' },
            {
                $group: {
                    _id: '$locationMetrics.locationName',
                    totalVisits: { $sum: '$locationMetrics.visitCount' },
                    totalTime: { $sum: '$locationMetrics.timeSpent' }
                }
            }
        ]);
        res.json(heatmapData);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching heatmap data' });
    }
});

// Get command usage statistics
router.get('/metrics/commands', async (req, res) => {
    try {
        const commandData = await GameData.aggregate([
            { $unwind: '$commandMetrics' },
            {
                $group: {
                    _id: '$commandMetrics.command',
                    totalUses: { $sum: '$commandMetrics.useCount' }
                }
            }
        ]);
        res.json(commandData);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching command statistics' });
    }
});

// Get audio playback statistics
router.get('/metrics/audio', async (req, res) => {
    try {
        const audioData = await GameData.aggregate([
            { $unwind: '$audioMetrics' },
            {
                $group: {
                    _id: '$audioMetrics.audioId',
                    totalPlays: { $sum: '$audioMetrics.playCount' },
                    totalDuration: { $sum: '$audioMetrics.totalDuration' }
                }
            }
        ]);
        res.json(audioData);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching audio statistics' });
    }
});

// Get player session statistics
router.get('/metrics/sessions', async (req, res) => {
    try {
        const sessionData = await GameData.aggregate([
            {
                $group: {
                    _id: null,
                    totalPlayTime: { $sum: '$sessionMetrics.totalPlayTime' },
                    activeSessions: {
                        $sum: { $cond: ['$sessionMetrics.isActive', 1, 0] }
                    },
                    averagePlayTime: { $avg: '$sessionMetrics.totalPlayTime' }
                }
            }
        ]);
        res.json(sessionData[0] || {});
    } catch (error) {
        res.status(500).json({ message: 'Error fetching session statistics' });
    }
});

// Get overall game progress statistics
router.get('/metrics/progress', async (req, res) => {
    try {
        const progressData = await GameData.aggregate([
            {
                $group: {
                    _id: null,
                    averageProgress: { $avg: '$gameProgress' },
                    totalPlayers: { $sum: 1 },
                    completedGames: {
                        $sum: { $cond: [{ $gte: ['$gameProgress', 100] }, 1, 0] }
                    }
                }
            }
        ]);
        res.json(progressData[0] || {});
    } catch (error) {
        res.status(500).json({ message: 'Error fetching progress statistics' });
    }
});

// Export metrics data
router.get('/metrics/export', async (req, res) => {
    try {
        const metrics = await GameData.find({})
            .select('sessionMetrics locationMetrics audioMetrics commandMetrics gameProgress')
            .lean();

        res.json({
            exportDate: new Date(),
            metrics: metrics
        });
    } catch (error) {
        res.status(500).json({ message: 'Error exporting metrics' });
    }
});

// Get user achievements statistics
router.get('/metrics/achievements', async (req, res) => {
    try {
        const achievementData = await GameData.aggregate([
            { $unwind: '$achievements' },
            {
                $group: {
                    _id: '$achievements.name',
                    totalUnlocks: { $sum: 1 },
                    firstUnlock: { $min: '$achievements.unlockedAt' },
                    lastUnlock: { $max: '$achievements.unlockedAt' }
                }
            }
        ]);
        res.json(achievementData);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching achievement statistics' });
    }
});

module.exports = router;
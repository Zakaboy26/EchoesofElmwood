const request = require('supertest');
const mongoose = require('mongoose');
const express = require('express');
const GameProgress = require('../../models/GameProgress');
require('dotenv').config();

const app = express();
app.use(express.json());
const gameRoutes = require('../../routes/game');
app.use('/api/game', gameRoutes);

describe('Settings Routes', () => {
    beforeAll(async () => {
        await mongoose.connect(process.env.MONGO_URI);
    });

    afterAll(async () => {
        await GameProgress.deleteMany({});
        await mongoose.connection.close();
    });

    beforeEach(async () => {
        await GameProgress.deleteMany({});
    });

    test('Should save user settings', async () => {
        // Given a user with settings
        const userId = new mongoose.Types.ObjectId();
        const mockSettings = {
            userId: userId.toString(),
            settings: {
                volume: 0.8,
                speechSpeed: 1.2,
                subtitles: true
            }
        };

        // When saving the settings
        const response = await request(app)
            .post('/api/game/settings/save')
            .send(mockSettings);

        // Then the settings should be saved successfully
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        // And the settings should be retrievable
        const savedProgress = await GameProgress.findOne({ userId });
        expect(savedProgress.settings).toEqual(mockSettings.settings);
    });

    test('Should update existing settings', async () => {
        // Given a user with existing settings
        const userId = new mongoose.Types.ObjectId();
        const initialSettings = {
            userId: userId.toString(),
            settings: {
                volume: 0.5,
                speechSpeed: 1.0
            }
        };

        await request(app)
            .post('/api/game/settings/save')
            .send(initialSettings);

        // When updating the settings
        const updatedSettings = {
            userId: userId.toString(),
            settings: {
                volume: 0.8,
                speechSpeed: 1.5
            }
        };

        const response = await request(app)
            .post('/api/game/settings/save')
            .send(updatedSettings);

        // Then the settings should be updated
        expect(response.status).toBe(200);

        const savedSettings = await GameProgress.findOne({ userId });
        expect(savedSettings.settings.volume).toBe(0.8);
        expect(savedSettings.settings.speechSpeed).toBe(1.5);
    });

    test('Should load default settings for new user', async () => {
        // Given a new user ID
        const userId = new mongoose.Types.ObjectId();

        // When fetching settings for this new user
        const response = await request(app)
            .get('/api/game/settings')
            .query({ userId: userId.toString() });

        // Then default settings should be returned
        expect(response.status).toBe(200);
        expect(response.body.settings).toEqual({
            volume: 1.0,
            speechSpeed: 1.0,
            subtitles: true,
            mainVolume: 50,
            narrationVolume: 50,
            isTextToSpeechEnabled: true,
            isMicMuted: false,
            isMuted: false
        });
    });

    test('Should handle missing user ID when fetching settings', async () => {
        // When fetching settings without a user ID
        const response = await request(app)
            .get('/api/game/settings')
            .query({});

        // Then an error response should be returned
        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('User ID is required');
    });

    test('Should maintain other user data when updating settings', async () => {
        // Given a user with existing progress and settings
        const userId = new mongoose.Types.ObjectId();
        const initialProgress = new GameProgress({
            userId,
            episodeNumber: 1,
            currentScene: 'initial',
            choices: [{
                sceneId: 'start',
                choiceMade: 'continue',
                timestamp: new Date()
            }],
            settings: {
                volume: 0.5,
                speechSpeed: 1.0
            }
        });
        await initialProgress.save();

        // When updating only the settings
        const newSettings = {
            userId: userId.toString(),
            settings: {
                volume: 0.9,
                speechSpeed: 1.8
            }
        };

        await request(app)
            .post('/api/game/settings/save')
            .send(newSettings);

        // Then other progress data should remain intact
        const savedProgress = await GameProgress.findOne({ userId });
        expect(savedProgress.episodeNumber).toBe(1);
        expect(savedProgress.currentScene).toBe('initial');
        expect(savedProgress.choices).toHaveLength(1);
        expect(savedProgress.settings.volume).toBe(0.9);
        expect(savedProgress.settings.speechSpeed).toBe(1.8);
    });
});
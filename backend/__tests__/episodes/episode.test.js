const request = require('supertest');
const mongoose = require('mongoose');
const GameProgress = require('../../models/GameProgress');
const express = require('express');
require('dotenv').config();

const app = express();
app.use(express.json());
const gameRoutes = require('../../routes/game');
app.use('/api/game', gameRoutes);

describe('Episode Routes', () => {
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

    test('Should save episode progress', async () => {
        // Given a valid game progress object
        const mockProgress = {
            userId: new mongoose.Types.ObjectId(),
            episodeNumber: 1,
            currentScene: 'musicRoom',
            choices: [{
                sceneId: 'initial',
                choiceMade: 'musicRoom',
                timestamp: new Date()
            }]
        };

        // When the progress is saved
        const response = await request(app)
            .post('/api/game/progress/save')
            .send(mockProgress);

        // Then the response should indicate success
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
    });

    test('Should get episode progress', async () => {
        // Given a valid user ID and episode number
        const userId = new mongoose.Types.ObjectId();

        // When fetching the episode progress
        const response = await request(app)
            .get('/api/game/progress')
            .query({
                userId: userId.toString(),
                episodeNumber: 1
            });

        // Then the response should contain the current scene
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('currentScene');
    });

    test('Should delete progress', async () => {
        // Given existing game progress
        const userId = new mongoose.Types.ObjectId();
        await GameProgress.create({
            userId,
            episodeNumber: 1,
            currentScene: 'initial'
        });

        // When the progress is deleted
        const response = await request(app)
            .delete('/api/game/progress')
            .send({ userId: userId.toString() });

        // Then the progress should no longer exist
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        const deletedProgress = await GameProgress.findOne({ userId });
        expect(deletedProgress).toBeNull();
    });

    test('Should get last played episode', async () => {
        // Given progress with a last played episode
        const userId = new mongoose.Types.ObjectId();
        await GameProgress.create({
            userId,
            episodeNumber: 2,
            lastPlayedEpisode: 2,
            currentScene: 'initial'
        });

        // When fetching the last played episode
        const response = await request(app)
            .get('/api/game/lastPlayed')
            .query({ userId: userId.toString() });

        // Then the response should indicate the last played episode
        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('lastPlayedEpisode', 2);
    });

    test('Should save and load settings', async () => {
        // Given valid user settings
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
        const saveResponse = await request(app)
            .post('/api/game/settings/save')
            .send(mockSettings);

        // Then the settings should be saved successfully
        expect(saveResponse.status).toBe(200);
        expect(saveResponse.body.success).toBe(true);

        // When loading the settings
        const loadResponse = await request(app)
            .get('/api/game/settings')
            .query({ userId: userId.toString() });

        // Then the loaded settings should match the saved settings
        expect(loadResponse.status).toBe(200);
        expect(loadResponse.body.settings).toMatchObject(mockSettings.settings);
    });

    test('Should handle invalid progress save', async () => {
        // Given an invalid game progress object
        const invalidProgress = {
            episodeNumber: 1,
            currentScene: 'musicRoom'
        };

        // When attempting to save the invalid progress
        const response = await request(app)
            .post('/api/game/progress/save')
            .send(invalidProgress);

        // Then the response should indicate an error
        expect(response.status).toBe(500);
    });

    test('Should handle analytics request', async () => {
        // Given a user ID without analytics data
        const userId = new mongoose.Types.ObjectId();

        // When fetching analytics data
        const response = await request(app)
            .get('/api/game/analytics')
            .query({ userId: userId.toString() });

        // Then the response should indicate no analytics available
        expect(response.status).toBe(404);
    });

    test('Should update last played episode', async () => {
        // Given initial progress for episode 1
        const userId = new mongoose.Types.ObjectId();
        await GameProgress.create({
            userId,
            episodeNumber: 1,
            lastPlayedEpisode: 1,
            currentScene: 'initial'
        });

        // When saving progress for episode 2
        const updateResponse = await request(app)
            .post('/api/game/progress/save')
            .send({
                userId: userId.toString(),
                episodeNumber: 2,
                currentScene: 'initial'
            });

        // Then the last played episode should be updated
        expect(updateResponse.status).toBe(200);

        const progress = await GameProgress.findOne({ userId });
        expect(progress.lastPlayedEpisode).toBe(2);
    });
});

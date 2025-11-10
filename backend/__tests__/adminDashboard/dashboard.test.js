const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const GameData = require('../../models/GameData');

let mongoServer;

beforeAll(async () => {
    try {
        mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();
        await mongoose.connect(mongoUri);
    } catch (error) {
        console.error('Setup Error:', error);
    }
});

afterAll(async () => {
    try {
        await mongoose.connection.close();
        if (mongoServer) {
            await mongoServer.stop({ doCleanup: true, force: true });
        }
    } catch (error) {
        console.error('Cleanup Error:', error);
    }
});

describe('Admin Dashboard Data Tests', () => {
    beforeEach(async () => {
        try {
            await GameData.deleteMany({});
        } catch (error) {
            console.error('Clean up error:', error);
        }
    });

    // Location Metrics Tests
    describe('Location Metrics', () => {
        test('should aggregate location metrics correctly', async () => {
            // Given
            await GameData.create([
                {
                    userId: new mongoose.Types.ObjectId(),
                    locationMetrics: [
                        { locationName: 'Main Hall', visitCount: 10 },
                        { locationName: 'Library', visitCount: 5 }
                    ]
                },
                {
                    userId: new mongoose.Types.ObjectId(),
                    locationMetrics: [
                        { locationName: 'Main Hall', visitCount: 8 },
                        { locationName: 'Library', visitCount: 3 }
                    ]
                }
            ]);

            // When
            const locationStats = await GameData.aggregate([
                { $unwind: '$locationMetrics' },
                {
                    $group: {
                        _id: '$locationMetrics.locationName',
                        totalVisits: { $sum: '$locationMetrics.visitCount' }
                    }
                }
            ]);

            // Then
            expect(locationStats).toHaveLength(2);
            const mainHallStats = locationStats.find(loc => loc._id === 'Main Hall');
            const libraryStats = locationStats.find(loc => loc._id === 'Library');
            expect(mainHallStats.totalVisits).toBe(18);
            expect(libraryStats.totalVisits).toBe(8);
        });

        test('should handle empty location metrics', async () => {
            // Given
            // No data is inserted

            // When
            const locationStats = await GameData.aggregate([
                { $unwind: '$locationMetrics' },
                {
                    $group: {
                        _id: '$locationMetrics.locationName',
                        totalVisits: { $sum: '$locationMetrics.visitCount' }
                    }
                }
            ]);

            // Then
            expect(locationStats).toHaveLength(0);
        });
    });

    // Command Usage Tests
    describe('Command Usage Metrics', () => {
        test('should aggregate command usage metrics correctly', async () => {
            // Given
            await GameData.create([
                {
                    userId: new mongoose.Types.ObjectId(),
                    commandMetrics: [
                        { command: 'look', useCount: 20 },
                        { command: 'take', useCount: 15 }
                    ]
                },
                {
                    userId: new mongoose.Types.ObjectId(),
                    commandMetrics: [
                        { command: 'look', useCount: 10 },
                        { command: 'take', useCount: 5 }
                    ]
                }
            ]);

            // When
            const commandStats = await GameData.aggregate([
                { $unwind: '$commandMetrics' },
                {
                    $group: {
                        _id: '$commandMetrics.command',
                        totalUses: { $sum: '$commandMetrics.useCount' }
                    }
                }
            ]);

            // Then
            expect(commandStats).toHaveLength(2);
            const lookStats = commandStats.find(cmd => cmd._id === 'look');
            const takeStats = commandStats.find(cmd => cmd._id === 'take');
            expect(lookStats.totalUses).toBe(30);
            expect(takeStats.totalUses).toBe(20);
        });

        test('should handle empty command metrics', async () => {
            // Given
            // No data is inserted

            // When
            const commandStats = await GameData.aggregate([
                { $unwind: '$commandMetrics' },
                {
                    $group: {
                        _id: '$commandMetrics.command',
                        totalUses: { $sum: '$commandMetrics.useCount' }
                    }
                }
            ]);

            // Then
            expect(commandStats).toHaveLength(0);
        });
    });

    // Audio Interaction Tests
    describe('Audio Interaction Metrics', () => {
        test('should aggregate audio interaction metrics correctly', async () => {
            // Given
            await GameData.create([
                {
                    userId: new mongoose.Types.ObjectId(),
                    audioMetrics: [
                        { audioId: 'mainHall', playCount: 5, totalDuration: 300 },
                        { audioId: 'library', playCount: 3, totalDuration: 180 }
                    ]
                },
                {
                    userId: new mongoose.Types.ObjectId(),
                    audioMetrics: [
                        { audioId: 'mainHall', playCount: 2, totalDuration: 120 },
                        { audioId: 'library', playCount: 4, totalDuration: 240 }
                    ]
                }
            ]);

            // When
            const audioStats = await GameData.aggregate([
                { $unwind: '$audioMetrics' },
                {
                    $group: {
                        _id: '$audioMetrics.audioId',
                        totalPlays: { $sum: '$audioMetrics.playCount' },
                        totalDuration: { $sum: '$audioMetrics.totalDuration' }
                    }
                }
            ]);

            // Then
            expect(audioStats).toHaveLength(2);
            const mainHallAudio = audioStats.find(audio => audio._id === 'mainHall');
            const libraryAudio = audioStats.find(audio => audio._id === 'library');
            expect(mainHallAudio.totalPlays).toBe(7);
            expect(mainHallAudio.totalDuration).toBe(420);
            expect(libraryAudio.totalPlays).toBe(7);
            expect(libraryAudio.totalDuration).toBe(420);
        });

        test('should handle empty audio metrics', async () => {
            // Given
            // No data is inserted

            // When
            const audioStats = await GameData.aggregate([
                { $unwind: '$audioMetrics' },
                {
                    $group: {
                        _id: '$audioMetrics.audioId',
                        totalPlays: { $sum: '$audioMetrics.playCount' },
                        totalDuration: { $sum: '$audioMetrics.totalDuration' }
                    }
                }
            ]);

            // Then
            expect(audioStats).toHaveLength(0);
        });
    });

    // Overall Game Statistics Tests
    describe('Overall Game Statistics', () => {
        test('should calculate total players correctly', async () => {
            // Given
            await GameData.create([
                { userId: new mongoose.Types.ObjectId() },
                { userId: new mongoose.Types.ObjectId() }
            ]);

            // When
            const playerCount = await GameData.countDocuments();

            // Then
            expect(playerCount).toBe(2);
        });

        test('should handle multiple metrics for the same user', async () => {
            // Given
            const userId = new mongoose.Types.ObjectId();
            await GameData.create([
                {
                    userId,
                    locationMetrics: [{ locationName: 'Main Hall', visitCount: 10 }],
                    commandMetrics: [{ command: 'look', useCount: 20 }],
                    audioMetrics: [{ audioId: 'mainHall', playCount: 5, totalDuration: 300 }]
                }
            ]);

            // When
            const stats = await GameData.findOne({ userId });

            // Then
            expect(stats.locationMetrics).toHaveLength(1);
            expect(stats.commandMetrics).toHaveLength(1);
            expect(stats.audioMetrics).toHaveLength(1);
        });
    });
});
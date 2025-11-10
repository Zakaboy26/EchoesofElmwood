const express = require('express');
const router = express.Router();

// Mock data for the scoreboard
const scoreboardData = [
    { player: "Alice", score: 100 },
    { player: "Bob", score: 90 },
    { player: "Charlie", score: 80 },
];

// GET route to fetch scoreboard data
router.get('/', (req, res) => {
    res.json(scoreboardData);
});

module.exports = router;

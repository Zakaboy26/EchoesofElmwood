const calculateTimeSpent = (startTime) => {
    return (Date.now() - startTime) / 1000;
};

const updateCommandMetrics = (metrics, command) => {
    const currentCount = metrics.commandsUsed.get(command) || 0;
    metrics.commandsUsed.set(command, currentCount + 1);
    return metrics;
};

const updateLocationMetrics = (metrics, scene, timeSpent) => {
    const locationIndex = metrics.locationsVisited.findIndex(l => l.scene === scene);

    if (locationIndex > -1) {
        metrics.locationsVisited[locationIndex].timeSpent += timeSpent;
        metrics.locationsVisited[locationIndex].lastVisited = new Date();
    } else {
        metrics.locationsVisited.push({
            scene,
            timeSpent,
            lastVisited: new Date()
        });
    }

    return metrics;
};

module.exports = {
    calculateTimeSpent,
    updateCommandMetrics,
    updateLocationMetrics
};
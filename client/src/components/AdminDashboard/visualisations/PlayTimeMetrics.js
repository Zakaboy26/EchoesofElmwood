import React from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';

const PlayTimeMetrics = ({ totalPlayTime = 0 }) => {  // Changed from data to totalPlayTime
    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return '0h 0m';
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}h ${minutes}m`;
    };

    const progress = totalPlayTime ? (totalPlayTime / (24 * 3600)) * 100 : 0;

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%'
            }}
        >
            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                <CircularProgress
                    variant="determinate"
                    value={progress}
                    size={200}
                    thickness={4}
                    sx={{
                        color: '#9c27b0',
                        '& .MuiCircularProgress-circle': {
                            strokeLinecap: 'round',
                        },
                    }}
                />
                <Box
                    sx={{
                        top: 0,
                        left: 0,
                        bottom: 0,
                        right: 0,
                        position: 'absolute',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Typography
                        variant="h4"
                        component="div"
                        color="white"
                        sx={{ fontWeight: 'bold' }}
                    >
                        {formatTime(totalPlayTime)}
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
};

export default PlayTimeMetrics;
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Box, useTheme } from '@mui/material';

const Heatmap = ({ data }) => {
    const theme = useTheme();

    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis
                    dataKey="locationName"
                    stroke="#fff"
                    tick={{ fill: '#fff' }}
                />
                <YAxis
                    stroke="#fff"
                    tick={{ fill: '#fff' }}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: '#1e1e1e',
                        border: '1px solid #9c27b0',
                        color: '#fff'
                    }}
                />
                <Bar
                    dataKey="visitCount"
                    fill="#9c27b0"
                    radius={[4, 4, 0, 0]}
                />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default Heatmap;
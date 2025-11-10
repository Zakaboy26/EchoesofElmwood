import React from 'react';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from 'recharts';

const AudioPlayChart = ({ data }) => {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis
                    dataKey="audioId"
                    stroke="#fff"
                    style={{
                        fontSize: '0.8rem',
                        fontFamily: 'Roboto',
                    }}
                />
                <YAxis
                    stroke="#fff"
                    style={{
                        fontSize: '0.8rem',
                        fontFamily: 'Roboto',
                    }}
                />
                <Area
                    type="monotone"
                    dataKey="playCount"
                    stroke="#9c27b0"
                    fill="#9c27b0"
                    fillOpacity={0.3}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: '#424242',
                        border: 'none',
                        borderRadius: '4px',
                        color: '#fff',
                    }}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
};

export default AudioPlayChart;
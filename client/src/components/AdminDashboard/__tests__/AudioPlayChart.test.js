import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AudioPlayChart from '../visualisations/AudioPlayChart';

// Mock Recharts components
jest.mock('recharts', () => ({
    ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>,
    AreaChart: ({ children }) => <div data-testid="area-chart">{children}</div>,
    Area: () => <div data-testid="area" />,
    XAxis: () => <div data-testid="x-axis" />,
    YAxis: () => <div data-testid="y-axis" />,
    CartesianGrid: () => <div data-testid="cartesian-grid" />,
    Tooltip: () => <div data-testid="tooltip" />
}));

const mockData = [
    { audioId: 'audio1', playCount: 5 },
    { audioId: 'audio2', playCount: 10 }
];

describe('AudioPlayChart', () => {
    test('renders chart components', () => {
        render(<AudioPlayChart data={mockData} />);

        expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
        expect(screen.getByTestId('area-chart')).toBeInTheDocument();
        expect(screen.getByTestId('area')).toBeInTheDocument();
    });

    test('handles empty data', () => {
        render(<AudioPlayChart data={[]} />);
        expect(screen.getByTestId('area-chart')).toBeInTheDocument();
    });
});
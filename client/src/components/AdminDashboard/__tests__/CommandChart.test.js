import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import CommandChart from '../visualisations/CommandChart';

// Mock Recharts components
jest.mock('recharts', () => ({
    ResponsiveContainer: ({ children }) => <div data-testid="responsive-container">{children}</div>,
    BarChart: ({ children }) => <div data-testid="bar-chart">{children}</div>,
    Bar: () => <div data-testid="bar" />,
    XAxis: () => <div data-testid="x-axis" />,
    YAxis: () => <div data-testid="y-axis" />,
    CartesianGrid: () => <div data-testid="cartesian-grid" />,
    Tooltip: () => <div data-testid="tooltip" />
}));

const mockData = [
    { command: 'play', count: 5 },
    { command: 'stop', count: 3 }
];

describe('CommandChart', () => {
    test('renders chart components', () => {
        render(<CommandChart data={mockData} />);

        expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
        expect(screen.getByTestId('bar')).toBeInTheDocument();
    });

    test('handles empty data', () => {
        render(<CommandChart data={[]} />);
        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });
});
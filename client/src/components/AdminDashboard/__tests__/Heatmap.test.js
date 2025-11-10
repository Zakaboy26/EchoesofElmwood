import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Heatmap from '../visualisations/Heatmap';
import { ThemeProvider, createTheme } from '@mui/material';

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
    { locationName: 'Location 1', visitCount: 5 },
    { locationName: 'Location 2', visitCount: 3 }
];

const theme = createTheme();

describe('Heatmap', () => {
    test('renders chart components', () => {
        render(
            <ThemeProvider theme={theme}>
                <Heatmap data={mockData} />
            </ThemeProvider>
        );

        expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
        expect(screen.getByTestId('bar')).toBeInTheDocument();
        expect(screen.getByTestId('x-axis')).toBeInTheDocument();
        expect(screen.getByTestId('y-axis')).toBeInTheDocument();
        expect(screen.getByTestId('cartesian-grid')).toBeInTheDocument();
        expect(screen.getByTestId('tooltip')).toBeInTheDocument();
    });

    test('handles empty data', () => {
        render(
            <ThemeProvider theme={theme}>
                <Heatmap data={[]} />
            </ThemeProvider>
        );
        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });
});
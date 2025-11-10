import { render } from '@testing-library/react';
import React from 'react';

export function renderWithContainer(ui, { width = 500, height = 300, ...options } = {}) {
    return render(
        <div
            data-testid="chart-container"
            style={{
                width: `${width}px`,
                height: `${height}px`,
                position: 'absolute',
                visibility: 'visible',
                top: 0,
                left: 0
            }}
        >
            {ui}
        </div>,
        options
    );
}
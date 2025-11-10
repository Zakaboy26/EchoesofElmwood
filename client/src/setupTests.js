import '@testing-library/jest-dom';

// Mock ResizeObserver
class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
}

window.ResizeObserver = ResizeObserver;

// Mock IntersectionObserver
class IntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
}

window.IntersectionObserver = IntersectionObserver;

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    })),
});

// Mock fullscreen API
Object.defineProperty(document, 'fullscreenElement', {
    writable: true,
    value: null,
});

document.exitFullscreen = jest.fn();

// Mock D3 DOM manipulation
jest.mock('d3', () => ({
    ...jest.requireActual('d3'),
    select: jest.fn(() => ({
        selectAll: jest.fn(() => ({
            remove: jest.fn(),
            data: jest.fn(() => ({
                enter: jest.fn(() => ({
                    append: jest.fn(() => ({
                        attr: jest.fn(() => ({
                            style: jest.fn(() => ({
                                on: jest.fn()
                            }))
                        }))
                    }))
                }))
            }))
        })),
        append: jest.fn(() => ({
            attr: jest.fn(() => ({
                style: jest.fn()
            }))
        }))
    }))
}));
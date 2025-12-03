import '@testing-library/jest-dom';

global.fetch = (args: any) =>
  Promise.resolve({
    ok: true,
    json: () => {},
    text: () => {},
    ...args,
  }) as Promise<Response>;

// Mock matchMedia for Ant Design + JSDOM
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated but used by AntD
    removeListener: jest.fn(), // deprecated but used by AntD
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

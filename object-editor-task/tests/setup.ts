// tests/setup.ts
import { vi } from 'vitest';

// This file sets up the testing environment for your 3D editor tests
// It mocks browser APIs and WebGL functionality that Three.js needs

// ================================
// 1. WEBGL/CANVAS MOCKING
// ================================
// Three.js tries to create WebGL contexts, but tests run in Node.js
// This mock prevents errors when Three.js initializes renderers

global.HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
  // Mock WebGL context methods that Three.js calls
  fillRect: vi.fn(),
  clearRect: vi.fn(),
  getImageData: vi.fn(() => ({ data: new Array(4) })),
  putImageData: vi.fn(),
  createImageData: vi.fn(() => []),
  setTransform: vi.fn(),
  drawImage: vi.fn(),
  save: vi.fn(),
  fillText: vi.fn(),
  restore: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  closePath: vi.fn(),
  stroke: vi.fn(),
  translate: vi.fn(),
  scale: vi.fn(),
  rotate: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
  measureText: vi.fn(() => ({ width: 0 })),
  transform: vi.fn(),
  rect: vi.fn(),
  clip: vi.fn(),
}) as any);

// ================================
// 2. ANIMATION FRAME MOCKING  
// ================================
// Your App class uses requestAnimationFrame for the render loop
// In tests, we mock this to prevent infinite loops

global.requestAnimationFrame = vi.fn((cb) => {
  // Instead of 60fps, just call the callback after 16ms
  return setTimeout(cb, 16) as unknown as number;
});

global.cancelAnimationFrame = vi.fn((id) => {
  clearTimeout(id);
});

// ================================
// 3. PERFORMANCE API MOCKING
// ================================  
// Some Three.js components use performance.now() for timing
// Mock it to return a consistent timestamp

Object.defineProperty(global.performance, 'now', {
  writable: true,
  value: vi.fn(() => Date.now()),
});

// ================================
// 4. ADDITIONAL WEBGL MOCKS
// ================================
// Mock WebGL-specific APIs that might be called during tests

global.WebGLRenderingContext = vi.fn(() => ({
  canvas: {},
  drawingBufferWidth: 800,
  drawingBufferHeight: 600,
  getParameter: vi.fn(),
  getExtension: vi.fn(),
  // Add more WebGL methods as needed
})) as any;

// Mock WebGL2 context as well
global.WebGL2RenderingContext = vi.fn(() => ({
  canvas: {},
  drawingBufferWidth: 800,
  drawingBufferHeight: 600,
  getParameter: vi.fn(),
  getExtension: vi.fn(),
  // Add more WebGL2 methods and properties as needed
  READ_BUFFER: 0x0C02,
  UNPACK_ROW_LENGTH: 0x0CF2,
  UNPACK_SKIP_ROWS: 0x0CF3,
  UNPACK_SKIP_PIXELS: 0x0CF4,
  // ...add other required WebGL2 constants/methods if needed
})) as any;

// ================================
// 5. WINDOW/DOCUMENT MOCKS
// ================================
// Your App constructor might access window properties

Object.defineProperty(window, 'devicePixelRatio', {
  writable: true,
  value: 1,
});

// Mock resize observer if your app uses it
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// ================================
// 6. FILE SYSTEM MOCKS (Optional)
// ================================
// If you test file loading/saving functionality

global.File = vi.fn().mockImplementation((chunks, filename, options) => ({
  name: filename,
  size: chunks.reduce((acc: number, chunk: any) => acc + chunk.length, 0),
  type: options?.type || '',
}));

const MockFileReader = vi.fn().mockImplementation(() => ({
  readAsText: vi.fn(),
  readAsDataURL: vi.fn(),
  onload: null,
  onerror: null,
  result: null,
})) as any;
(MockFileReader as any).EMPTY = 0;
(MockFileReader as any).LOADING = 1;
(MockFileReader as any).DONE = 2;
global.FileReader = MockFileReader as unknown as typeof FileReader;

// ================================
// 7. CONSOLE SETUP (Optional)
// ================================
// Suppress Three.js warnings during tests (optional)

const originalConsoleWarn = console.warn;
console.warn = vi.fn((message, ...args) => {
  // Filter out Three.js WebGL warnings in tests
  if (typeof message === 'string' && message.includes('THREE.WebGL')) {
    return;
  }
  originalConsoleWarn(message, ...args);
});

// ================================
// WHY THIS FILE IS NEEDED:
// ================================
/*
1. **Three.js Dependencies**: Three.js expects browser APIs (WebGL, Canvas)
   that don't exist in Node.js test environment

2. **Animation Loops**: Your App class uses requestAnimationFrame
   which would cause infinite loops in tests

3. **WebGL Context**: Three.js WebGLRenderer tries to create WebGL contexts
   which fail in headless test environment

4. **DOM APIs**: Your editor uses DOM elements, file APIs, etc.
   that need mocking for tests

5. **Performance**: Mocked APIs run faster than real browser APIs
   making tests faster and more reliable

WITHOUT this setup file, you'd get errors like:
- "Cannot read property 'getContext' of undefined"
- "requestAnimationFrame is not defined" 
- "WebGLRenderingContext is not defined"
- Three.js WebGL initialization failures
*/
import { vi } from 'vitest';

// Keep existing Jest-style mocks usable under Vitest.
Object.assign(globalThis, { jest: vi });

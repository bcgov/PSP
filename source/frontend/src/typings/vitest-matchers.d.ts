import 'vitest';

import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers';

// Vitest 5 no longer reads the "jest.Matchers" namespace and reads custom matchers from "Matchers<R, T>" instead.
// The typings shipped with our versions of jest-dom and jest-styled-components do not support that yet.
declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, unused-imports/no-unused-vars
  interface Matchers<R, T> extends TestingLibraryMatchers<any, R> {
    toHaveStyleRule(property: string, value?: unknown, options?: jest.Options): R;
  }
}

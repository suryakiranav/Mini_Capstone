import '@testing-library/jest-dom'

// setupTests.js
import { beforeAll } from 'vitest'

beforeAll(() => {
  const storage = {}

  global.localStorage = {
    getItem: (key) => storage[key] || null,
    setItem: (key, value) => { storage[key] = value },
    removeItem: (key) => { delete storage[key] },
    clear: () => { Object.keys(storage).forEach(key => delete storage[key]) },
  }
})
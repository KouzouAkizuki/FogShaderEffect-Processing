// Vitest — pruebas unitarias de la lógica pura de la escena.

module.exports = {
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.js'],
    globals: true,
    testTimeout: 10000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['src/**/*.js'],
      // p5.min.js es vendorizado.
      exclude: ['src/libraries/**', '**/*.config.js'],
      all: true,
    },
  },
};

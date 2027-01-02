# Browser regression tests

From the `site` directory with Node.js and npm installed:

```sh
npm ci --legacy-peer-deps
npx playwright install chromium
npm run test:browser
```

Playwright starts the Gatsby development server and tests Shape Builder in a real Chromium browser. The drawing-layer regression tests count the actual nested SVG elements and grid rectangle, exercise clearing, shape replacement and navigation, and inject single drawing errors to verify recovery. Browser results are written under `.cache/playwright-results`.

An existing compatible Chromium can be selected with the optional `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` environment variable.

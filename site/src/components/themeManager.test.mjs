import test from "node:test";
import assert from "node:assert/strict";
import { createThemeManager, getSystemTheme } from "./themeManager.mjs";

const THEME_STORAGE_KEY = "theme";

const createStorage = (initial = {}) => {
  const values = new Map(Object.entries(initial));
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
    clear: () => values.clear(),
  };
};

const createBrowserWindow = ({
  dark = false,
  storage = createStorage(),
  supportsMatchMedia = true,
  legacyMediaListeners = false,
} = {}) => {
  const mediaListeners = new Set();
  const storageListeners = new Set();
  const mediaQuery = {
    matches: dark,
  };
  if (legacyMediaListeners) {
    mediaQuery.addListener = listener => mediaListeners.add(listener);
    mediaQuery.removeListener = listener => mediaListeners.delete(listener);
  } else {
    mediaQuery.addEventListener = (_event, listener) => mediaListeners.add(listener);
    mediaQuery.removeEventListener = (_event, listener) => mediaListeners.delete(listener);
  }

  return {
    get localStorage() {
      if (storage instanceof Error) {
        throw storage;
      }
      return storage;
    },
    ...(supportsMatchMedia && { matchMedia: () => mediaQuery }),
    addEventListener: (event, listener) => {
      if (event === "storage") storageListeners.add(listener);
    },
    removeEventListener: (event, listener) => {
      if (event === "storage") storageListeners.delete(listener);
    },
    dispatchStorage: (
      newValue,
      key = THEME_STORAGE_KEY,
      storageArea = storage,
    ) => {
      for (const listener of storageListeners) {
        listener({ key, newValue, storageArea });
      }
    },
    setSystemDark: matches => {
      mediaQuery.matches = matches;
      for (const listener of mediaListeners) listener({ matches });
    },
    listenerCounts: () => ({
      storage: storageListeners.size,
      media: mediaListeners.size,
    }),
  };
};

test("detects system preference and validates stored themes", () => {
  assert.equal(getSystemTheme({ matchMedia: () => ({ matches: true }) }), "dark");
  assert.equal(getSystemTheme({ matchMedia: () => ({ matches: false }) }), "light");
  assert.equal(getSystemTheme({}), "dark");
  assert.equal(getSystemTheme({ matchMedia: () => {
    throw new Error("blocked");
  } }), "dark");
});

test("uses system preference when no saved preference exists", () => {
  let theme;
  const browserWindow = createBrowserWindow({ dark: true });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  assert.equal(theme, "dark");

  manager.cleanup();
});

test("manual preferences override system preference", () => {
  let theme;
  const storage = createStorage({ theme: "light" });
  const browserWindow = createBrowserWindow({ dark: true, storage });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  assert.equal(theme, "light");
  browserWindow.setSystemDark(true);
  assert.equal(theme, "light");

  manager.clearThemePreference();
  assert.equal(theme, "dark");
  manager.cleanup();
});

test("synchronizes light and dark themes across browser tabs", () => {
  let tabATheme;
  let tabBTheme;
  const sharedStorage = createStorage();
  const tabAWindow = createBrowserWindow({ storage: sharedStorage });
  const tabBWindow = createBrowserWindow({ storage: sharedStorage });
  const tabA = createThemeManager(tabAWindow, value => {
    tabATheme = value;
  });
  const tabB = createThemeManager(tabBWindow, value => {
    tabBTheme = value;
  });

  tabA.setTheme("dark");
  tabBWindow.dispatchStorage("dark");
  assert.equal(tabATheme, "dark");
  assert.equal(tabBTheme, "dark");

  tabB.setTheme("light");
  tabAWindow.dispatchStorage("light");
  assert.equal(tabATheme, "light");
  assert.equal(tabBTheme, "light");

  tabA.cleanup();
  tabB.cleanup();
});

test("system changes apply only without a manual preference", () => {
  let systemTheme;
  const systemWindow = createBrowserWindow({ dark: false });
  const systemManager = createThemeManager(systemWindow, value => {
    systemTheme = value;
  });
  systemWindow.setSystemDark(true);
  assert.equal(systemTheme, "dark");

  let manualTheme;
  const manualWindow = createBrowserWindow({
    dark: false,
    storage: createStorage({ theme: "light" }),
  });
  const manualManager = createThemeManager(manualWindow, value => {
    manualTheme = value;
  });
  manualWindow.setSystemDark(true);
  assert.equal(manualTheme, "light");

  systemManager.cleanup();
  manualManager.cleanup();
});

test("storage removal and localStorage.clear fall back to system preference", () => {
  let theme;
  const storage = createStorage({ theme: "dark" });
  const browserWindow = createBrowserWindow({ dark: false, storage });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  storage.removeItem(THEME_STORAGE_KEY);
  browserWindow.dispatchStorage(null);
  assert.equal(theme, "light");

  browserWindow.setSystemDark(true);
  storage.clear();
  browserWindow.dispatchStorage(null, null);
  assert.equal(theme, "dark");

  manager.cleanup();
});

test("invalid stored values are ignored and removed", () => {
  let theme;
  const storage = createStorage({ theme: "sepia" });
  const browserWindow = createBrowserWindow({ dark: true, storage });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  assert.equal(theme, "dark");
  assert.equal(storage.getItem(THEME_STORAGE_KEY), null);

  browserWindow.dispatchStorage("unexpected");
  assert.equal(theme, "dark");
  manager.cleanup();
});

test("unrelated storage areas and keys do not update the theme", () => {
  let theme;
  const browserWindow = createBrowserWindow({ dark: false });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  browserWindow.dispatchStorage("dark", THEME_STORAGE_KEY, createStorage());
  browserWindow.dispatchStorage("dark", "unrelated");
  assert.equal(theme, "light");

  manager.cleanup();
});

test("handles unavailable storage and missing matchMedia", () => {
  let theme;
  const browserWindow = createBrowserWindow({
    dark: false,
    storage: null,
    supportsMatchMedia: false,
  });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  assert.equal(theme, "dark");
  manager.setTheme("light");
  assert.equal(theme, "light");
  manager.clearThemePreference();
  assert.equal(theme, "dark");
  manager.cleanup();
});

test("handles throwing localStorage access", () => {
  let theme;
  const browserWindow = createBrowserWindow({
    dark: true,
    storage: new Error("storage blocked"),
  });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  assert.equal(theme, "dark");
  manager.setTheme("light");
  assert.equal(theme, "light");
  manager.cleanup();
});

test("uses system preference when localStorage is unavailable", () => {
  let theme;
  const browserWindow = createBrowserWindow({
    dark: true,
    storage: null,
  });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  assert.equal(theme, "dark");
  manager.setTheme("light");
  assert.equal(theme, "light");
  browserWindow.setSystemDark(false);
  assert.equal(theme, "light");
  manager.cleanup();
});

test("supports legacy media-query listeners", () => {
  let theme;
  const browserWindow = createBrowserWindow({
    dark: false,
    legacyMediaListeners: true,
  });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  browserWindow.setSystemDark(true);
  assert.equal(theme, "dark");
  manager.cleanup();
  assert.deepEqual(browserWindow.listenerCounts(), { storage: 0, media: 0 });
});

test("cleanup removes modern storage and system-theme listeners", () => {
  const browserWindow = createBrowserWindow();
  let theme;
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  assert.deepEqual(browserWindow.listenerCounts(), { storage: 1, media: 1 });
  manager.cleanup();
  assert.deepEqual(browserWindow.listenerCounts(), { storage: 0, media: 0 });
  browserWindow.dispatchStorage("dark");
  browserWindow.setSystemDark(true);
  assert.notEqual(theme, "dark");
});

test("prefers current stored theme over stale storage event newValue", () => {
  let theme;
  const storage = createStorage({ theme: "dark" });
  const browserWindow = createBrowserWindow({ dark: false, storage });
  const manager = createThemeManager(browserWindow, value => {
    theme = value;
  });

  // Simulate a delayed storage event carrying an older "light" value.
  browserWindow.dispatchStorage("light");

  assert.equal(theme, "dark");
  manager.cleanup();
});
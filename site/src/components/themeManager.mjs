const THEME_STORAGE_KEY = "theme";

const isValidTheme = value => value === "light" || value === "dark";

export const getSystemTheme = browserWindow => {
  try {
    if (typeof browserWindow?.matchMedia !== "function") {
      return "dark";
    }

    return browserWindow.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "dark";
  }
};

export const createThemeManager = (browserWindow, onThemeChange) => {
  if (!browserWindow) {
    return {
      setTheme: () => {},
      clearThemePreference: () => {},
      cleanup: () => {},
    };
  }

  let storage = null;
  try {
    storage = browserWindow.localStorage;
  } catch {
    storage = null;
  }

  let manualTheme = null;
  if (storage) {
    try {
      const rawTheme = storage.getItem(THEME_STORAGE_KEY);
      if (isValidTheme(rawTheme)) {
        manualTheme = rawTheme;
      } else if (rawTheme !== null) {
        storage.removeItem(THEME_STORAGE_KEY);
      }
    } catch {
      manualTheme = null;
    }
  }

  onThemeChange(manualTheme || getSystemTheme(browserWindow));

  let mediaQuery = null;
  const handleSystemThemeChange = event => {
    if (manualTheme === null) {
      onThemeChange(event.matches ? "dark" : "light");
    }
  };

  try {
    if (typeof browserWindow.matchMedia === "function") {
      mediaQuery = browserWindow.matchMedia("(prefers-color-scheme: dark)");
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener("change", handleSystemThemeChange);
      } else if (mediaQuery.addListener) {
        mediaQuery.addListener(handleSystemThemeChange);
      }
    }
  } catch {
    mediaQuery = null;
  }

  const handleStorage = event => {
    if (event.key !== THEME_STORAGE_KEY && event.key !== null) {
      return;
    }

    if (event.storageArea && event.storageArea !== storage) {
      return;
    }

    let nextValue = event.newValue;
    let canAccessStorage = false;
    if (storage) {
      try {
        nextValue = storage.getItem(THEME_STORAGE_KEY);
        canAccessStorage = true;
      } catch {
        nextValue = event.newValue;
      }
    }

    if (isValidTheme(nextValue)) {
      manualTheme = nextValue;
      onThemeChange(nextValue);
      return;
    }

    if (nextValue === null) {
      manualTheme = null;
      onThemeChange(getSystemTheme(browserWindow));
      return;
    }

    manualTheme = null;
    onThemeChange(getSystemTheme(browserWindow));
    if (canAccessStorage) {
      try {
        storage.removeItem(THEME_STORAGE_KEY);
      } catch {
        // Keep the current tab usable if localStorage is unavailable.
      }
    }
  };

  browserWindow.addEventListener("storage", handleStorage);

  const setTheme = mode => {
    if (!isValidTheme(mode)) {
      return;
    }

    let storedTheme;
    try {
      storedTheme = storage?.getItem(THEME_STORAGE_KEY) || null;
    } catch {
      // The preference can still be applied when storage is restricted.
    }

    if (manualTheme === mode && storedTheme === mode) {
      return;
    }

    try {
      storage?.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Keep the current tab usable if localStorage is unavailable.
    }

    manualTheme = mode;
    onThemeChange(mode);
  };

  const clearThemePreference = () => {
    if (manualTheme === null) {
      return;
    }

    try {
      storage?.removeItem(THEME_STORAGE_KEY);
    } catch {
      // Keep the current tab usable if localStorage is unavailable.
    }

    manualTheme = null;
    onThemeChange(getSystemTheme(browserWindow));
  };

  const cleanup = () => {
    browserWindow.removeEventListener("storage", handleStorage);
    if (mediaQuery?.removeEventListener) {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    } else if (mediaQuery?.removeListener) {
      mediaQuery.removeListener(handleSystemThemeChange);
    }
  };

  return { setTheme, clearThemePreference, cleanup };
};
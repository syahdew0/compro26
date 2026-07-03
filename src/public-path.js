if (typeof window !== 'undefined') {
  const themeBaseUrl = window.__THEME_BASE_URL__ || window.PUBLIC_PATH;
  if (themeBaseUrl) {
    // eslint-disable-next-line no-undef, camelcase
    __webpack_public_path__ = themeBaseUrl;
  }
}

const raw = import.meta.env;

export const env = {
  omdbKey: raw.VITE_OMDB_KEY || "",
  omdbApiUrl: raw.VITE_OMDB_API_URL || "https://www.omdbapi.com/",
  productsApiUrl: raw.VITE_PRODUCTS_API_URL || "https://dummyjson.com",
  appVersion: raw.VITE_APP_VERSION || "3.0.0",
  isDev: Boolean(raw.DEV),
  isProd: Boolean(raw.PROD),
};

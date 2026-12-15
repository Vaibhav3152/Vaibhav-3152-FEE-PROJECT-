// Every network call goes through this one helper.

export async function fetchJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const error = new Error("Request failed with status " + response.status);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export function getFriendlyError(error) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return "You are offline. Check your internet connection and try again.";
  }
  if (error.status === 404) return "We could not find that (error 404).";
  if (error.status === 401) return "The API key was not accepted (401). Check VITE_OMDB_KEY in your .env file.";
  if (error.status === 429) return "Too many requests (429). Wait a moment and try again.";
  if (error.status >= 500) return "The server is having problems right now. Please try again.";
  return error.message || "Something went wrong.";
}

export function prettyCategory(slug) {
  const text = String(slug).replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

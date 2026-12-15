import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MoviesPage from "../../pages/MoviesPage.jsx";
import { useWatchlistStore } from "../../store/watchlistStore.js";
import { env } from "../../config/env.js"; // in Jest this is the plain object from src/__mocks__/env.js
import { renderWithProviders } from "../../test/renderWithProviders.jsx";

const movie = (n, extra = {}) => ({ imdbID: "tt" + n, Title: "Movie " + n, Year: String(2000 + n), Poster: "https://img.test/" + n + ".jpg", ...extra });
const reply = (body, ok = true, status = 200) => Promise.resolve({ ok, status, json: () => Promise.resolve(body) });

function installApi({ results = [movie(1), movie(2)], total, notFound = false, apiError = "" } = {}) {
  global.fetch = jest.fn((url) => {
    if (url.includes("&i=")) {
      return reply({ Year: "2001", Rated: "PG", Runtime: "100 min", Genre: "Drama", imdbRating: "8.1", Director: "Jane Doe", Actors: "A, B", Plot: "A long plot." });
    }
    if (apiError) return reply({ Response: "False", Error: apiError });
    if (notFound) return reply({ Response: "False", Error: "Movie not found!" });
    return reply({ Response: "True", Search: results, totalResults: String(total ?? results.length) });
  });
}

const searchFor = async (user, text) => user.type(screen.getByLabelText("Search for a movie"), text);
const calls = () => global.fetch.mock.calls.map((c) => c[0]);

beforeEach(() => {
  env.omdbKey = "test-key";
  useWatchlistStore.setState({ movies: [] });
});

describe("MoviesPage: setup and search", () => {
  test("without an API key it shows the setup steps instead of a broken search box", () => {
    env.omdbKey = "";
    renderWithProviders(<MoviesPage />);
    expect(screen.getByText("One-time setup")).toBeInTheDocument();
    expect(screen.getByText(/VITE_OMDB_KEY/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Search for a movie")).not.toBeInTheDocument();
  });

  test("starts with a prompt and makes NO request until the user types", () => {
    installApi();
    renderWithProviders(<MoviesPage />);
    expect(screen.getByText("Type a movie name to start searching.")).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("typing searches once (debounced) and shows the result cards and count", async () => {
    installApi({ total: 25 });
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);

    await searchFor(user, "bat");
    expect(global.fetch).not.toHaveBeenCalled(); // still waiting for the user to stop typing

    expect(await screen.findByText("Movie 1", {}, { timeout: 2000 })).toBeInTheDocument();
    expect(screen.getByText("Movie 2")).toBeInTheDocument();
    expect(screen.getByText("25 results, showing 2")).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(calls()[0]).toContain("s=bat");
    expect(calls()[0]).toContain("apikey=test-key");
    expect(calls()[0]).toContain("type=movie");
  });

  test("the type selector re-runs the search for TV series", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "bat");
    await screen.findByText("Movie 1", {}, { timeout: 2000 });

    await user.selectOptions(screen.getByLabelText("Show"), "series");
    await waitFor(() => expect(calls().at(-1)).toContain("type=series"));
  });

  test("shows 'No movies found.' when OMDb says Movie not found!", async () => {
    installApi({ notFound: true });
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "zzzz");
    expect(await screen.findByText("No movies found.", {}, { timeout: 2000 })).toBeInTheDocument();
  });

  test("shows OMDb's own error message, and Retry searches again", async () => {
    installApi({ apiError: "Invalid API key!" });
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "bat");
    expect(await screen.findByRole("alert", {}, { timeout: 2000 })).toHaveTextContent(/Invalid API key!/);

    installApi();
    await user.click(screen.getByRole("button", { name: /retry|try again/i }));
    expect(await screen.findByText("Movie 1")).toBeInTheDocument();
  });

  test("a network failure becomes a friendly message, not a crash", async () => {
    global.fetch = jest.fn(() => Promise.reject(new TypeError("Failed to fetch")));
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "bat");
    expect(await screen.findByRole("alert", {}, { timeout: 8000 })).toBeInTheDocument();
  }, 15000);

  test("clearing the search box goes back to the prompt", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "bat");
    await screen.findByText("Movie 1", {}, { timeout: 2000 });

    await user.clear(screen.getByLabelText("Search for a movie"));
    expect(await screen.findByText("Type a movie name to start searching.", {}, { timeout: 2000 })).toBeInTheDocument();
    expect(screen.queryByText("Movie 1")).not.toBeInTheDocument();
  });
});

describe("MoviesPage: paging, sorting, details and watchlist", () => {
  test("'Load more' fetches page 2, appends it and skips duplicates", async () => {
    global.fetch = jest.fn((url) =>
      reply({
        Response: "True",
        totalResults: "15",
        Search: url.includes("page=2") ? [movie(2), movie(3)] : [movie(1), movie(2)], // movie 2 is repeated
      })
    );
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "bat");
    await screen.findByText("Movie 1", {}, { timeout: 2000 });

    await user.click(screen.getByRole("button", { name: "Load more" }));
    expect(await screen.findByText("Movie 3")).toBeInTheDocument();
    expect(screen.getAllByText("Movie 2")).toHaveLength(1);
    expect(screen.getByText("15 results, showing 3")).toBeInTheDocument();
  });

  test("there is no Load more button when everything is already loaded", async () => {
    installApi({ total: 2 });
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "bat");
    await screen.findByText("Movie 1", {}, { timeout: 2000 });
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  test("sorting by title and by newest reorders the loaded cards", async () => {
    installApi({ results: [movie(2, { Title: "Zed", Year: "1999" }), movie(3, { Title: "Alpha", Year: "2010" })] });
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "x");
    await screen.findByText("Zed", {}, { timeout: 2000 });
    const titles = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);

    expect(titles()).toEqual(["Zed", "Alpha"]);
    await user.click(screen.getByRole("button", { name: /Sort: Best match/ }));
    await user.click(screen.getByRole("menuitem", { name: "Title A-Z" }));
    expect(titles()).toEqual(["Alpha", "Zed"]);

    await user.click(screen.getByRole("button", { name: /Sort: Title A-Z/ }));
    await user.click(screen.getByRole("menuitem", { name: "Newest first" }));
    expect(titles()).toEqual(["Alpha", "Zed"]); // 2010 before 1999
  });

  test("Details opens a modal that loads the full information", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "bat");
    await screen.findByText("Movie 1", {}, { timeout: 2000 });

    await user.click(screen.getByRole("button", { name: "Details for Movie 1" }));
    const dialog = screen.getByRole("dialog", { name: "Movie 1" });
    expect(await within(dialog).findByText("A long plot.")).toBeInTheDocument();
    expect(within(dialog).getByText(/Jane Doe/)).toBeInTheDocument();
    expect(calls().at(-1)).toContain("i=tt1");
  });

  test("saving a movie updates the watchlist store, the card and the counter; removing undoes it", async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "bat");
    await screen.findByText("Movie 1", {}, { timeout: 2000 });

    await user.click(screen.getByRole("button", { name: "Add to watchlist: Movie 1" }));
    expect(useWatchlistStore.getState().movies).toEqual([expect.objectContaining({ imdbID: "tt1", Title: "Movie 1" })]);
    expect(screen.getByRole("button", { name: /Watchlist \(1\)/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove from watchlist: Movie 1" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /Watchlist \(1\)/ }));
    const dialog = screen.getByRole("dialog", { name: "My watchlist" });
    await user.click(within(dialog).getByRole("button", { name: "Remove Movie 1 from watchlist" }));
    expect(useWatchlistStore.getState().movies).toEqual([]);
    expect(within(dialog).getByText("Nothing saved yet.")).toBeInTheDocument();
  });

  test("a movie with Poster 'N/A' shows a placeholder, and a javascript: poster is never used as an image", async () => {
    installApi({ results: [movie(1, { Poster: "N/A" }), movie(2, { Poster: "javascript:alert(1)" })] });
    const user = userEvent.setup();
    renderWithProviders(<MoviesPage />);
    await searchFor(user, "x");
    await screen.findByText("Movie 1", {}, { timeout: 2000 });
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});

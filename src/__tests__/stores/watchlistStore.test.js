import { useWatchlistStore } from "../../store/watchlistStore.js";

const movie = { imdbID: "tt1", Title: "Heat", Year: "1995", Poster: "N/A" };

beforeEach(() => useWatchlistStore.setState({ movies: [] }));

describe("watchlist store", () => {
  test("toggleMovie adds a movie that is not saved", () => {
    useWatchlistStore.getState().toggleMovie(movie);
    expect(useWatchlistStore.getState().movies).toEqual([movie]);
  });

  test("toggleMovie removes a movie that is already saved", () => {
    const { toggleMovie } = useWatchlistStore.getState();
    toggleMovie(movie);
    toggleMovie(movie);
    expect(useWatchlistStore.getState().movies).toEqual([]);
  });

  test("it is saved in localStorage", () => {
    useWatchlistStore.getState().toggleMovie(movie);
    expect(JSON.parse(window.localStorage.getItem("nebula-watchlist")).state.movies).toHaveLength(1);
  });
});

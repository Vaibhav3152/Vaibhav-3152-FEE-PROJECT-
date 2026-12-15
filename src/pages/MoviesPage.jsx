import { useState, useEffect, useRef } from "react";
import { fetchJson, getFriendlyError } from "../utils/api.js";
import { useDebounce } from "../hooks/useDebounce.js";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll.js";
import { useWatchlistStore } from "../store/watchlistStore.js";
import { useToast } from "../context/ToastContext.jsx";
import { useActivityStore } from "../store/activityStore.js";
import { env } from "../config/env.js";
import { safeImageUrl } from "../utils/safeUrl.js";
import Field from "../components/ui/Field.jsx";
import Dropdown from "../components/ui/Dropdown.jsx";
import Modal from "../components/ui/Modal.jsx";
import { SkeletonGrid } from "../components/ui/Skeleton.jsx";
import { LoadingMessage, ErrorMessage, EmptyMessage } from "../components/ui/StatusMessage.jsx";

const typeOptions = [
  { value: "movie", label: "Movies" },
  { value: "series", label: "TV series" },
];
const sortLabels = { match: "Best match", newest: "Newest first", title: "Title A-Z" };

async function searchOmdb(term, type, page) {
  let url = env.omdbApiUrl + "?apikey=" + env.omdbKey + "&s=" + encodeURIComponent(term) + "&page=" + page;
  if (type) url += "&type=" + type;

  const data = await fetchJson(url);

  if (data.Response === "False") {
    if (data.Error === "Movie not found!") return { movies: [], total: 0 };
    throw new Error(data.Error);
  }

  return { movies: data.Search, total: Number(data.totalResults) };
}

function Poster({ movie }) {
  const url = safeImageUrl(movie.Poster);
  if (movie.Poster === "N/A" || url === "") {
    return (
      <div className="card__image card__image--tall card__image--empty" aria-hidden="true">
        &#127916;
      </div>
    );
  }
  return <img src={url} alt={"Poster of " + movie.Title} loading="lazy" className="card__image card__image--tall" />;
}

function MovieCard({ movie, saved, onDetails, onToggleSaved }) {
  return (
    <article className="card">
      <Poster movie={movie} />
      <h3>{movie.Title}</h3>
      <p className="hint">{movie.Year}</p>
      <div className="row">
        <button type="button" className="btn btn--sm" aria-label={"Details for " + movie.Title} onClick={() => onDetails(movie)}>
          Details
        </button>
        <button
          type="button"
          className="btn btn--sm btn--primary"
          aria-pressed={saved}
          aria-label={(saved ? "Remove from watchlist: " : "Add to watchlist: ") + movie.Title}
          onClick={() => onToggleSaved(movie)}
        >
          {saved ? "✓ Saved" : "+ Watchlist"}
        </button>
      </div>
    </article>
  );
}

export default function MoviesPage() {
  const [searchText, setSearchText] = useState("");
  const [type, setType] = useState("movie");
  const [sortBy, setSortBy] = useState("match");
  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailsError, setDetailsError] = useState("");
  const [showWatchlist, setShowWatchlist] = useState(false);

  const watchlist = useWatchlistStore((state) => state.movies);
  const { showToast } = useToast();

  const term = useDebounce(searchText.trim(), 500); 

  const currentSearch = useRef("");

  function runSearch() {
    currentSearch.current = term + "|" + type;
    setPage(1);

    if (term === "" || !env.omdbKey) {
      setMovies([]);
      setTotalResults(0);
      setError("");
      return;
    }

    let ignore = false;
    setLoading(true);
    setError("");

    searchOmdb(term, type, 1)
      .then((result) => {
        if (ignore) return;
        setMovies(result.movies);
        setTotalResults(result.total);
      })
      .catch((err) => {
        if (!ignore) setError(getFriendlyError(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }

  useEffect(runSearch, [term, type]);

  async function loadMore() {
    const search = currentSearch.current;
    const nextPage = page + 1;

    setLoadingMore(true);
    try {
      const result = await searchOmdb(term, type, nextPage);
      if (search !== currentSearch.current) return;

      setMovies((old) => [...old, ...result.movies.filter((m) => !old.some((o) => o.imdbID === m.imdbID))]);
      setPage(nextPage);
    } catch (err) {
      if (search === currentSearch.current) setError(getFriendlyError(err));
    } finally {
      setLoadingMore(false);
    }
  }

  const hasMore = movies.length > 0 && page * 10 < totalResults;
  const canLoadMore = hasMore && !loading && !loadingMore && error === "";
  const sentinelRef = useInfiniteScroll(loadMore, canLoadMore);

  useEffect(() => {
    setDetails(null);
    setDetailsError("");
    if (!selected) return;

    let ignore = false;
    fetchJson(env.omdbApiUrl + "?apikey=" + env.omdbKey + "&i=" + selected.imdbID + "&plot=full")
      .then((data) => {
        if (!ignore) setDetails(data);
      })
      .catch((err) => {
        if (!ignore) setDetailsError(getFriendlyError(err));
      });

    return () => {
      ignore = true;
    };
  }, [selected]);

  let shownMovies = movies;
  if (sortBy === "newest") shownMovies = [...movies].sort((a, b) => parseInt(b.Year) - parseInt(a.Year));
  else if (sortBy === "title") shownMovies = [...movies].sort((a, b) => a.Title.localeCompare(b.Title));

  function isSaved(movie) {
    return watchlist.some((m) => m.imdbID === movie.imdbID);
  }

  function toggleSaved(movie) {
    const wasSaved = isSaved(movie);
    useWatchlistStore.getState().toggleMovie({ imdbID: movie.imdbID, Title: movie.Title, Year: movie.Year, Poster: movie.Poster });
    useActivityStore.getState().logActivity((wasSaved ? "Removed " : "Saved ") + movie.Title + (wasSaved ? " from" : " to") + " the watchlist", "movie");
    showToast(wasSaved ? "Removed from watchlist" : "Added to watchlist", "success");
  }

  const sortItems = Object.keys(sortLabels).map((key) => ({
    label: sortLabels[key],
    isActive: sortBy === key,
    onClick: () => setSortBy(key),
  }));

  if (!env.omdbKey) {
    return (
      <div className="narrow">
        <h1>Movie search</h1>
        <div className="card">
          <h2>One-time setup</h2>
          <ol>
            <li>Get a free key at omdbapi.com/apikey.aspx and click the activation link in the email.</li>
            <li>
              In the project folder create a file named <code>.env</code> with this line:
              <br />
              <code>VITE_OMDB_KEY=your_key_here</code>
            </li>
            <li>
              Stop the dev server and run <code>npm run dev</code> again.
            </li>
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="heading-row">
        <h1>Movie search</h1>
        <button type="button" className="btn" onClick={() => setShowWatchlist(true)}>
          &#9733; Watchlist ({watchlist.length})
        </button>
      </div>

      <div className="toolbar">
        <div className="toolbar__grow">
          <Field
            label="Search for a movie"
            type="search"
            name="search"
            value={searchText}
            placeholder="batman, love, space..."
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
        <Field label="Show" as="select" name="type" value={type} options={typeOptions} onChange={(e) => setType(e.target.value)} />
        <Dropdown buttonText={"Sort: " + sortLabels[sortBy]} items={sortItems} align="right" />
      </div>

      {term === "" && <EmptyMessage text="Type a movie name to start searching." hint="Results load as you scroll." />}
      {loading && <SkeletonGrid count={10} tall label="Searching..." />}
      {error && <ErrorMessage message={error} onRetry={runSearch} />}
      {term !== "" && !loading && !error && movies.length === 0 && <EmptyMessage text="No movies found." />}
      {movies.length > 0 && (
        <p className="hint">
          {totalResults} results, showing {movies.length}
        </p>
      )}

      {!loading && (
        <div className="card-grid">
          {shownMovies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} saved={isSaved(movie)} onDetails={setSelected} onToggleSaved={toggleSaved} />
          ))}
        </div>
      )}

      {loadingMore && <LoadingMessage text="Loading more..." />}

      <div ref={sentinelRef} className="sentinel"></div>
      {hasMore && !loadingMore && (
        <button type="button" className="btn" onClick={loadMore}>
          Load more
        </button>
      )}

      <Modal title={selected ? selected.Title : ""} isOpen={selected !== null} onClose={() => setSelected(null)}>
        {detailsError && <ErrorMessage message={detailsError} />}
        {!details && !detailsError && <LoadingMessage text="Loading details..." />}
        {details && (
          <div>
            <p className="hint">
              {details.Year} &middot; {details.Rated} &middot; {details.Runtime} &middot; {details.Genre}
            </p>
            <p>
              <strong>IMDb rating:</strong> {details.imdbRating} / 10
            </p>
            <p>
              <strong>Director:</strong> {details.Director}
            </p>
            <p>
              <strong>Cast:</strong> {details.Actors}
            </p>
            <p>{details.Plot}</p>
            <button type="button" className="btn btn--primary" onClick={() => toggleSaved(selected)}>
              {isSaved(selected) ? "Remove from watchlist" : "Add to watchlist"}
            </button>
          </div>
        )}
      </Modal>

      <Modal title="My watchlist" isOpen={showWatchlist} onClose={() => setShowWatchlist(false)}>
        {watchlist.length === 0 && <EmptyMessage text="Nothing saved yet." />}
        <ul className="list-plain">
          {watchlist.map((movie) => (
            <li key={movie.imdbID} className="row">
              <span className="cart-item__info">
                {movie.Title} ({movie.Year})
              </span>
              <button
                type="button"
                className="btn btn--sm btn--danger"
                aria-label={"Remove " + movie.Title + " from watchlist"}
                onClick={() => toggleSaved(movie)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}

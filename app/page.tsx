"use client";

import { useEffect, useRef, useState } from "react";
import type { Movie, MovieDetails, SearchResponse } from "./types";

function releaseYear(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.slice(0, 4) : "Year unavailable";
}

function Poster({ movie, size = "w342" }: { movie: Movie; size?: "w342" | "w500" }) {
  return movie.poster_path ? (
    // TMDB poster URLs are supplied by the movie API, not user input.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`https://image.tmdb.org/t/p/${size}${movie.poster_path}`} alt={`Poster for ${movie.title}`} loading="lazy" className="h-full w-full object-cover" />
  ) : (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-zinc-800 px-3 text-center text-sm text-zinc-300" aria-label={`No poster available for ${movie.title}`}>
      <span aria-hidden="true" className="text-3xl">🎬</span>No poster available
    </div>
  );
}

const movieGenres = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 10770, name: "TV Movie" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedGenre, setSelectedGenre] = useState("");
const [selectedYear, setSelectedYear] = useState("");
const [minimumRating, setMinimumRating] = useState("");
const [sortBy, setSortBy] = useState("popularity.desc");
const [discoverData, setDiscoverData] = useState<SearchResponse | null>(null);
const [discoverPage, setDiscoverPage] = useState(1);
const [discoverLoading, setDiscoverLoading] = useState(false);
const [discoverError, setDiscoverError] = useState("");
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [flippedId, setFlippedId] = useState<number | null>(null);
  const [flippedSectionCard, setFlippedSectionCard] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const [trendingMovies, setTrendingMovies] = useState<Movie[] | null>(null);
const [upcomingMovies, setUpcomingMovies] = useState<Movie[] | null>(null);
const [trendingError, setTrendingError] = useState("");
const [upcomingError, setUpcomingError] = useState("");
const [watchlist, setWatchlist] = useState<Movie[]>([]);
const [watchlistLoaded, setWatchlistLoaded] = useState(false);

useEffect(() => {
  try {
    const savedMovies = localStorage.getItem("movie-night-watchlist");

    if (savedMovies) {
      const parsedMovies: unknown = JSON.parse(savedMovies);

      if (Array.isArray(parsedMovies)) {
        setWatchlist(parsedMovies as Movie[]);
      }
    }
  } catch {
    console.error("Couldn't load the saved watchlist.");
  } finally {
    setWatchlistLoaded(true);
  }
}, []);

useEffect(() => {
  if (!watchlistLoaded) return;

  localStorage.setItem(
    "movie-night-watchlist",
    JSON.stringify(watchlist)
  );
}, [watchlist, watchlistLoaded]);

useEffect(() => {
  const controller = new AbortController();

  async function loadTrending() {
    try {
      const response = await fetch("/api/movies/trending", {
        signal: controller.signal,
      });
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error || "Couldn't load trending movies.");
      }

      if (!Array.isArray(json.results)) {
        throw new Error("Unexpected trending movie data.");
      }

      if (!controller.signal.aborted) {
        setTrendingMovies(json.results);
        setTrendingError("");
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setTrendingMovies([]);
        setTrendingError(
          err instanceof Error ? err.message : "Couldn't load trending movies."
        );
      }
    }
  }

  async function loadUpcoming() {
    try {
      const response = await fetch("/api/movies/upcoming", {
        signal: controller.signal,
      });
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error || "Couldn't load upcoming movies.");
      }

      if (!Array.isArray(json.results)) {
        throw new Error("Unexpected upcoming movie data.");
      }

      if (!controller.signal.aborted) {
        setUpcomingMovies(json.results);
        setUpcomingError("");
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setUpcomingMovies([]);
        setUpcomingError(
          err instanceof Error ? err.message : "Couldn't load upcoming movies."
        );
      }
    }
  }

  void loadTrending();
  void loadUpcoming();

  return () => controller.abort();
}, []);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => window.clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    if (!debouncedQuery) return;
    const controller = new AbortController();
    async function search() {
      try {
        const response = await fetch(`/api/movies/search?query=${encodeURIComponent(debouncedQuery)}&page=${page}`, { signal: controller.signal });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || "Search failed. Please try again.");
        if (!Array.isArray(json.results)) throw new Error("Unexpected movie data. Please try again.");
        if (!controller.signal.aborted) { setData(json); setError(""); }
      } catch (err) {
        if (!controller.signal.aborted) { setData(null); setError(err instanceof Error ? err.message : "Search failed."); }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void search();
    return () => controller.abort();
  }, [debouncedQuery, page]);


  const hasDiscoveryFilters = Boolean(
    selectedGenre ||
    selectedYear ||
    minimumRating ||
    sortBy !== "popularity.desc"
  );

  useEffect(() => {
    if (query.trim() || !hasDiscoveryFilters) {
      setDiscoverData(null);
      setDiscoverError("");
      setDiscoverLoading(false);
      return;
    }

    const controller = new AbortController();

    async function discoverMovies() {
      setDiscoverLoading(true);
      setDiscoverError("");

      try {
        const params = new URLSearchParams({
          page: String(discoverPage),
          sort_by: sortBy,
        });

        if (selectedGenre) params.set("with_genres", selectedGenre);
        if (selectedYear) params.set("primary_release_year", selectedYear);
        if (minimumRating) params.set("vote_average.gte", minimumRating);

        const response = await fetch(
          `/api/movies/discover?${params.toString()}`,
          { signal: controller.signal }
        );

        const json = await response.json();

        if (!response.ok) {
          throw new Error(json.error || "Movie discovery failed.");
        }

        if (!Array.isArray(json.results)) {
          throw new Error("Unexpected movie data. Please try again.");
        }

        if (!controller.signal.aborted) {
          setDiscoverData(json);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setDiscoverData(null);
          setDiscoverError(
            err instanceof Error ? err.message : "Movie discovery failed."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setDiscoverLoading(false);
        }
      }
    }

    void discoverMovies();

    return () => controller.abort();
  }, [
    query,
    hasDiscoveryFilters,
    selectedGenre,
    selectedYear,
    minimumRating,
    sortBy,
    discoverPage,
  ]);


  const queryIsSettled = query.trim() === debouncedQuery;
  const isSearching = !!query.trim() && (loading || !queryIsSettled);
  const showResults = !!query.trim() && queryIsSettled && !loading && !error && !!data;

  function updateQuery(value: string) {
    setQuery(value);
    setPage(1);
    setData(null);
    setError("");
    setLoading(!!value.trim());
    if (!value.trim()) setDebouncedQuery("");
  }

  function changePage(nextPage: number) {
    setPage(nextPage);
    setData(null);
    setError("");
    setLoading(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    if (selectedId === null) return;
    const controller = new AbortController();
    async function loadDetails() {
      try {
        const response = await fetch(`/api/movies/${selectedId}`, { signal: controller.signal });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || "Couldn't load movie details.");
        if (!controller.signal.aborted) setDetails(json);
      } catch (err) {
        if (!controller.signal.aborted) setDetailsError(err instanceof Error ? err.message : "Couldn't load details.");
      } finally {
        if (!controller.signal.aborted) setDetailsLoading(false);
      }
    }
    void loadDetails();
    return () => controller.abort();
  }, [selectedId]);

  useEffect(() => {
    if (selectedId === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeDetails();
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])')).filter(el => !el.hasAttribute("disabled"));
      if (!focusable.length) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      returnFocusRef.current?.focus();
    };
  }, [selectedId]);

  function openDetails(id: number) {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setDetails(null);
    setDetailsError("");
    setDetailsLoading(true);
    setSelectedId(id);
  }

  function closeDetails() {
  setSelectedId(null);
  setFlippedId(null);
  setFlippedSectionCard(null);
}

function toggleWatchlist(movie: Movie) {
  setWatchlist(current => {
    const alreadySaved = current.some(
      savedMovie => savedMovie.id === movie.id
    );

    if (alreadySaved) {
      return current.filter(
        savedMovie => savedMovie.id !== movie.id
      );
    }

    return [...current, movie];
  });
}



function renderMovieSection(
  title: string,
  movies: Movie[] | null,
  sectionError: string
) {
  


  return (
    <section className="mt-10" aria-label={title}>
            <h2 className="mb-6 flex items-center gap-3 text-xl font-bold tracking-tight text-white sm:text-2xl">
        <span className="h-6 w-1 rounded-full bg-violet-500" aria-hidden="true" />
        {title}
      </h2>

      {movies === null && (
        <p role="status" className="text-sm text-zinc-300">
          Loading movies…
        </p>
      )}

      {sectionError && (
        <p role="alert" className="text-sm text-rose-300">
          {sectionError}
        </p>
      )}

      {movies !== null && !sectionError && movies.length === 0 && (
  title === "My Watchlist" ? (
    <div className="rounded-xl border border-violet-400/20 bg-violet-500/5 px-5 py-10 text-center">
      <div className="text-4xl" aria-hidden="true">🎬</div>
      <h3 className="mt-4 text-lg font-semibold text-white">
        Your watchlist is waiting!
      </h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-300">
        You haven't added any movies yet. Explore movies and add your favourites to keep them here for your next movie night.
      </p>
    </div>
  ) : (
    <p className="text-sm text-zinc-300">
      No movies are available right now.
    </p>
  )
)}

      {movies && movies.length > 0 && !sectionError && (
        <ul className="movie-card-row grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {movies.slice(0, 10).map((movie) => (
            <li
              key={movie.id}
              className={`movie-card min-w-0 ${
  flippedSectionCard === `${title}-${movie.id}` ? "active" : ""
}`}
            >
              <button
                type="button"
                onClick={() => {
  setFlippedSectionCard(`${title}-${movie.id}`);
  openDetails(movie.id);
}}
                aria-label={`View details for ${movie.title}, ${releaseYear(movie.release_date)}`}
                className="group block w-full rounded-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
              >
                <div className="movie-card-inner">
                  <div className="movie-card-front">
                                        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/5 bg-zinc-900 shadow-xl shadow-black/50 transition-all duration-500 group-hover:-translate-y-1 group-hover:border-emerald-500/50 group-hover:shadow-[0_0_20px_rgba(239,68,68,0.4),0_0_35px_rgba(16,185,129,0.3)]">
                      <div className="h-full w-full transition-transform duration-700 ease-out motion-safe:group-hover:scale-105">
                        <Poster movie={movie} />
                      </div>
                      {title === "My Watchlist" && (
  <span className="absolute left-2 top-2 z-10 rounded-full border border-emerald-300/30 bg-emerald-950/90 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 shadow-lg">
    ✓ Saved
  </span>
)}
                    </div>
                  </div>

                  <div className="movie-card-back rounded-xl border border-violet-400/40 bg-[#292238] p-4">
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <span className="text-4xl" aria-hidden="true">
                        🎬
                      </span>
                      <span className="mt-3 text-sm font-bold text-white">
                        {movie.title}
                      </span>
                      <span className="mt-2 text-xs text-violet-200">
                        Loading movie details…
                      </span>
                    </div>
                  </div>
                </div>

                <h3 className="mt-3 line-clamp-2 text-sm font-semibold leading-6 text-white transition-colors duration-200 group-hover:text-violet-200">
                  {movie.title}
                </h3>

                <p className="mt-1 text-sm text-zinc-300">
  {releaseYear(movie.release_date)}
</p>

                <span className="mt-2 inline-block text-xs font-semibold text-violet-300 transition-colors duration-200 group-hover:text-violet-200 group-hover:underline">
                  View details →
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const totalDiscoverPages = Math.min(discoverData?.total_pages ?? 1, 500);

const totalSearchPages = Math.min(data?.total_pages ?? 1, 500);

const searchPageWindowStart = Math.max(
  1,
  Math.min(page - 2, totalSearchPages - 4)
);

const visibleSearchPageNumbers = Array.from(
  { length: Math.min(5, totalSearchPages) },
  (_, index) => searchPageWindowStart + index
);

const pageWindowStart = Math.max(
  1,
  Math.min(discoverPage - 2, totalDiscoverPages - 4)
);

const visiblePageNumbers = Array.from(
  { length: Math.min(5, totalDiscoverPages) },
  (_, index) => pageWindowStart + index
);

    return (
    <main className="min-h-screen bg-[#0c0b12] text-zinc-100 relative">
      {/* Falling Snow Layer */}
      <div className="snow-container" aria-hidden="true" />

            {/* String Lights */}
      <div className="fixed top-0 left-0 w-full z-50 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="relative w-full h-16">
          {/* Sagging Wire */}
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 100">
            <path d="M0,0 Q 500,60 1000,0" fill="none" stroke="#3f3f46" strokeWidth="2" />
          </svg>
          
          {/* Hanging Bulbs */}
                                        {[...Array(15)].map((_, i) => {
            // toFixed(4) forces the server and browser to round exactly the same way
            const x = ((i / 14) * 100).toFixed(4);
            const offset = (Math.sin((parseFloat(x) / 100) * Math.PI) * 30).toFixed(4);
            
            return (
              <div 
                key={i} 
                className="absolute top-0 flex flex-col items-center"
                style={{ left: `${x}%`, transform: `translate(-50%, ${offset}px)` }}
              >
                <div className="h-2 w-0.5 bg-zinc-600"></div>
                <div className={`h-3.5 w-2.5 rounded-b-full rounded-t-sm shadow-[0_0_15px_currentColor] ${
                  i % 3 === 0 ? 'bg-red-500 text-red-500' : 
                  i % 3 === 1 ? 'bg-emerald-500 text-emerald-500' : 
                  'bg-amber-400 text-amber-400'
                }`}></div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-8 pt-12 sm:px-8 sm:pt-16">
        <header className="mb-8">
  <div className="mb-2 flex items-center gap-3">
    <span
      className="relative inline-flex items-center justify-center rounded-xl bg-violet-500/15 p-2 text-2xl"
      aria-hidden="true"
    >
      {/* Full-Width Santa Hat */}
      <svg
        viewBox="0 0 80 56"
        className="pointer-events-none absolute -top-6 -left-1.5 w-[calc(100%+12px)] -rotate-6 drop-shadow-sm"
      >
        {/* Red Cap */}
        <path
          d="M10 42 C14 14, 46 6, 70 22 C60 28, 58 35, 58 42 Z"
          fill="#ef4444"
        />
        {/* White Pom-Pom */}
        <circle cx="71" cy="23" r="6" fill="#ffffff" />
        {/* Full-Width White Fur Brim */}
        <rect x="6" y="38" width="58" height="10" rx="5" fill="#ffffff" />
      </svg>

      🎬
    </span>

    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
      Movie Night
    </h1>
  </div>
  <p className="text-sm text-zinc-300 sm:text-base">
    Find a movie worth watching tonight.
  </p>
</header>



                        {!query.trim() && !hasDiscoveryFilters && trendingMovies?.[0] && (
          <section
            aria-label="Featured movie"
            className="relative mb-12 min-h-[320px] overflow-hidden rounded-3xl bg-[#1b1923] bg-cover bg-center shadow-2xl shadow-black/50 ring-1 ring-white/5 sm:min-h-[420px]"
            style={{
              backgroundImage: trendingMovies[0].backdrop_path
                ? `linear-gradient(to right, rgba(12,11,18,1) 0%, rgba(12,11,18,0.85) 40%, rgba(12,11,18,0.1) 100%), url(https://image.tmdb.org/t/p/w1280${trendingMovies[0].backdrop_path})`
                : undefined,
            }}
          >
            <div className="flex min-h-[320px] max-w-2xl flex-col justify-end p-8 sm:min-h-[420px] sm:p-12">
              <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400" aria-hidden="true" />
                Featured this week
              </p>

              <h2 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-xl sm:text-6xl">
                {trendingMovies[0].title}
              </h2>

              <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base sm:leading-relaxed">
                {trendingMovies[0].overview || "Discover this trending movie."}
              </p>

              <button
                type="button"
                onClick={() => openDetails(trendingMovies[0].id)}
                className="mt-8 w-fit rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-violet-900/50 transition-all hover:scale-105 hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400 active:scale-95"
              >
                View Details
              </button>
            </div>
          </section>
        )}

        <section aria-label="Search movies">
          <label htmlFor="movie-search" className="mb-2 block text-sm font-medium text-zinc-200">Search for a movie</label>
                    <div className="group relative">
            <svg aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400 transition-colors group-focus-within:text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
            <input id="movie-search" type="search" autoComplete="off" maxLength={100} value={query} onChange={event => updateQuery(event.target.value)} placeholder="Try Superman, Dune, or Interstellar" className="w-full rounded-2xl border border-white/10 bg-white/5 py-4 pl-12 pr-4 text-base text-white shadow-inner backdrop-blur-md transition-all placeholder:text-zinc-500 hover:bg-white/10 focus:border-violet-500/50 focus:bg-[#1b1923] focus:outline-none focus:ring-4 focus:ring-violet-500/20" />
          </div>
        </section>

        
<section
  aria-label="Movie discovery filters"
  className="mt-5 rounded-2xl border border-white/10 bg-[#1b1923] p-4"
>
  <h2 className="mb-4 text-sm font-semibold text-white">
    Discover Movies
  </h2>

  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <div>
      <label htmlFor="genre-filter" className="mb-2 block text-sm text-zinc-300">
        Genre
      </label>
      <select
        id="genre-filter"
        value={selectedGenre}
        onChange={event => {
  setSelectedGenre(event.target.value);
  setDiscoverPage(1);
}}
        className="w-full rounded-lg border border-zinc-600 bg-[#292533] p-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-violet-400"
      >
        <option value="">All genres</option>
        {movieGenres.map(genre => (
          <option key={genre.id} value={genre.id}>
            {genre.name}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label htmlFor="year-filter" className="mb-2 block text-sm text-zinc-300">
        Release year
      </label>
      <input
        id="year-filter"
        type="number"
        min="1870"
        max="2100"
        value={selectedYear}
        onChange={event => {
  setSelectedYear(event.target.value);
  setDiscoverPage(1);
}}
        placeholder="Any year"
        className="w-full rounded-lg border border-zinc-600 bg-[#292533] p-3 text-sm text-white placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-violet-400"
      />
    </div>

    <div>
      <label htmlFor="rating-filter" className="mb-2 block text-sm text-zinc-300">
        Minimum rating
      </label>
      <select
        id="rating-filter"
        value={minimumRating}
        onChange={event => {
  setMinimumRating(event.target.value);
  setDiscoverPage(1);
}}
        className="w-full rounded-lg border border-zinc-600 bg-[#292533] p-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-violet-400"
      >
        <option value="">Any rating</option>
        <option value="5">5+ stars</option>
        <option value="6">6+ stars</option>
        <option value="7">7+ stars</option>
        <option value="8">8+ stars</option>
        <option value="9">9+ stars</option>
      </select>
    </div>

    <div>
      <label htmlFor="sort-filter" className="mb-2 block text-sm text-zinc-300">
        Sort by
      </label>
      <select
        id="sort-filter"
        value={sortBy}
        onChange={event => {
  setSortBy(event.target.value);
  setDiscoverPage(1);
}}
        className="w-full rounded-lg border border-zinc-600 bg-[#292533] p-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-violet-400"
      >
        <option value="popularity.desc">Most popular</option>
        <option value="popularity.asc">Least popular</option>
        <option value="vote_average.desc">Highest rated</option>
        <option value="vote_average.asc">Lowest rated</option>
        <option value="primary_release_date.desc">Newest first</option>
        <option value="primary_release_date.asc">Oldest first</option>
      </select>
    </div>
  </div>
</section>


        <div className="min-h-[35vh] flex-1" aria-live="polite" aria-busy={isSearching}>
          {!query.trim() && !hasDiscoveryFilters && (
            <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center sm:py-24">
              <div className="mb-5 rounded-3xl border border-violet-500/20 bg-violet-500/10 p-6 text-5xl" aria-hidden="true">🍿</div>
              <h2 className="text-xl font-semibold sm:text-2xl">What are we watching tonight?</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-300">Search for a movie by name. Explore posters, release years, ratings, and movie details.</p>
            </div>
          )}

          {!query.trim() && !hasDiscoveryFilters && (
  <>
   {renderMovieSection(
  "My Watchlist",
  watchlistLoaded ? watchlist : null,
  ""
)}
    {renderMovieSection(
      "Trending This Week",
      trendingMovies,
      trendingError
    )}

    {renderMovieSection(
      "Coming Soon",
      upcomingMovies,
      upcomingError
    )}
  </>
)}
          {!query.trim() && hasDiscoveryFilters && discoverLoading && (
  <p role="status" className="mt-8 text-sm text-zinc-300">
    Discovering movies…
  </p>
)}

{!query.trim() && hasDiscoveryFilters && discoverError && (
  <div role="alert" className="mt-8 rounded-xl border border-rose-500/30 bg-rose-500/10 p-5">
    <h2 className="font-semibold text-rose-200">
      We couldn't discover movies
    </h2>
    <p className="mt-2 text-sm text-rose-100">{discoverError}</p>
  </div>
)}
          

{!query.trim() &&
  hasDiscoveryFilters &&
  discoverData &&
  !discoverLoading &&
  !discoverError && (
    <section aria-label="Discovered movies" className="mt-8">
      {discoverData.results.length > 0 ? (
        <>
                    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="flex items-center gap-3 text-xl font-bold tracking-tight text-white sm:text-2xl">
              <span className="h-6 w-1 rounded-full bg-violet-500" aria-hidden="true" />
              Discover Movies
            </h2>
            <p className="text-sm text-zinc-300">
              {discoverData.total_results.toLocaleString()} movies found
            </p>
          </div>

          <ul className="movie-card-row grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {discoverData.results.map(movie => (
              <li
                key={movie.id}
                className={`movie-card min-w-0 ${flippedId === movie.id ? "active" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setFlippedId(current =>
                      current === movie.id ? null : movie.id
                    );
                    openDetails(movie.id);
                  }}
                  aria-label={`View details for ${movie.title}, ${releaseYear(movie.release_date)}`}
                  className="group block w-full rounded-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
                >
                  <div className="movie-card-inner">
                    <div className="movie-card-front">
                                            <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/5 bg-zinc-900 shadow-xl shadow-black/50 transition-all duration-500 group-hover:-translate-y-1 group-hover:border-emerald-500/50 group-hover:shadow-[0_0_20px_rgba(239,68,68,0.4),0_0_35px_rgba(16,185,129,0.3)]">
                        <div className="h-full w-full transition-transform duration-700 ease-out motion-safe:group-hover:scale-105">
                          <Poster movie={movie} />
                        </div>
                      </div>
                    </div>

                    <div className="movie-card-back rounded-xl border border-violet-400/40 bg-[#292238] p-4">
                      <div className="flex h-full flex-col items-center justify-center text-center">
                        <span className="text-4xl" aria-hidden="true">🎬</span>
                        <span className="mt-3 text-sm font-bold text-white">
                          {movie.title}
                        </span>
                        <span className="mt-2 text-xs text-violet-200">
                          Loading movie details…
                        </span>
                      </div>
                    </div>
                  </div>

                  <h3 className="mt-3 line-clamp-2 text-sm font-semibold leading-6 text-white transition-colors duration-200 group-hover:text-violet-200">
                    {movie.title}
                  </h3>

                  <p className="mt-1 text-sm text-zinc-300">
                    {releaseYear(movie.release_date)}
                  </p>

                  <span className="mt-1 inline-block text-xs font-medium text-violet-300 group-hover:underline">
                    View details →
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {discoverData.total_pages > 1 && (
            
<nav
  aria-label="Discovery results pages"
  className="mt-10 flex flex-nowrap items-center justify-center gap-1 overflow-x-auto border-t border-white/10 pt-6 pb-2 sm:gap-2"
>
  <button
    onClick={() => setDiscoverPage(current => Math.max(1, current - 1))}
    disabled={discoverPage <= 1}
    className="whitespace-nowrap rounded-lg border border-zinc-600 px-2 py-1.5 text-xs font-medium hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:py-2 sm:text-sm"
  >
    ← Prev
  </button>

  <div className="flex items-center justify-center gap-1 sm:gap-2">
    {pageWindowStart > 1 && (
      <>
        <button
          onClick={() => setDiscoverPage(1)}
          className="rounded-lg border border-zinc-600 px-2 py-1.5 text-xs font-medium hover:bg-white/10 sm:px-3 sm:py-2 sm:text-sm"
        >
          1
        </button>
        {pageWindowStart > 2 && (
          <span className="px-0.5 text-xs text-zinc-400 sm:px-1 sm:text-sm">…</span>
        )}
      </>
    )}

    {visiblePageNumbers.map(pageNumber => (
      <button
        key={pageNumber}
        onClick={() => setDiscoverPage(pageNumber)}
        aria-current={discoverPage === pageNumber ? "page" : undefined}
        className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition sm:px-3 sm:py-2 sm:text-sm ${
          discoverPage === pageNumber
            ? "border-violet-400 bg-violet-600 text-white"
            : "border-zinc-600 text-zinc-300 hover:bg-white/10"
        }`}
      >
        {pageNumber}
      </button>
    ))}

    {pageWindowStart + visiblePageNumbers.length - 1 < totalDiscoverPages && (
      <>
        {pageWindowStart + visiblePageNumbers.length < totalDiscoverPages && (
          <span className="px-0.5 text-xs text-zinc-400 sm:px-1 sm:text-sm">…</span>
        )}
        <button
          onClick={() => setDiscoverPage(totalDiscoverPages)}
          className="rounded-lg border border-zinc-600 px-2 py-1.5 text-xs font-medium hover:bg-white/10 sm:px-3 sm:py-2 sm:text-sm"
        >
          {totalDiscoverPages}
        </button>
      </>
    )}
  </div>

  <button
    onClick={() =>
      setDiscoverPage(current =>
        Math.min(totalDiscoverPages, current + 1)
      )
    }
    disabled={discoverPage >= totalDiscoverPages}
    className="whitespace-nowrap rounded-lg border border-zinc-600 px-2 py-1.5 text-xs font-medium hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:py-2 sm:text-sm"
  >
    Next →
  </button>
</nav>

          )}
        </>
      ) : (
        <div className="mx-auto max-w-md py-20 text-center">
          <div className="text-4xl" aria-hidden="true">🔎</div>
          <h2 className="mt-4 text-xl font-semibold">No movies found</h2>
          <p className="mt-2 text-sm text-zinc-300">
            Try changing your discovery filters.
          </p>
        </div>
      )}
    </section>
)}


          {isSearching && <div role="status" className="mt-10 flex items-center gap-3 text-zinc-300"><span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" aria-hidden="true"/>Searching for movies…</div>}
          {!!query.trim() && queryIsSettled && !isSearching && !!error && (
            <div role="alert" className="mt-8 rounded-xl border border-rose-500/30 bg-rose-500/10 p-5"><h2 className="font-semibold text-rose-200">We couldn't complete your search</h2><p className="mt-2 text-sm text-rose-100">{error}</p><button className="mt-4 rounded-lg bg-rose-100 px-4 py-2 font-medium text-rose-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" onClick={() => { setLoading(true); setError(""); setDebouncedQuery(""); window.setTimeout(() => setDebouncedQuery(query.trim()), 0); }}>Try again</button></div>
          )}
          {showResults && data && (
            <section aria-label="Movie results" className="mt-8">
              {data.results.length ? (
                <>
                                    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2"><h2 className="flex items-center gap-3 text-xl font-bold tracking-tight text-white sm:text-2xl"><span className="h-6 w-1 rounded-full bg-violet-500" aria-hidden="true" />Search results</h2><p className="text-sm text-zinc-300">{data.total_results.toLocaleString()} matches for “{debouncedQuery}”</p></div>
                  
<ul className="movie-card-row grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
  {data.results.map(movie => (
    <li
      key={movie.id}
      className={`movie-card min-w-0 ${flippedId === movie.id ? "active" : ""}`}
    >
      <button
        type="button"
        onClick={() => {
          setFlippedId(current => current === movie.id ? null : movie.id);
          openDetails(movie.id);
        }}
        aria-label={`View details for ${movie.title}, ${releaseYear(movie.release_date)}`}
        className="group block w-full rounded-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
      >
        <div className="movie-card-inner">
          <div className="movie-card-front">
                        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/5 bg-zinc-900 shadow-xl shadow-black/50 transition-all duration-500 group-hover:-translate-y-1 group-hover:border-emerald-500/50 group-hover:shadow-[0_0_20px_rgba(239,68,68,0.4),0_0_35px_rgba(16,185,129,0.3)]">
              <div className="h-full w-full transition-transform duration-700 ease-out motion-safe:group-hover:scale-105">
                <Poster movie={movie} />
              </div>
            </div>
          </div>
          <div className="movie-card-back rounded-xl border border-violet-400/40 bg-[#292238] p-4">
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="text-4xl" aria-hidden="true">🎬</span>
              <span className="mt-3 text-sm font-bold text-white">{movie.title}</span>
              <span className="mt-2 text-xs text-violet-200">Loading movie details…</span>
            
            </div>
          </div>
        </div>

        <h3 className="mt-3 line-clamp-2 text-sm font-semibold leading-6 text-white transition-colors duration-200 group-hover:text-violet-200">
          {movie.title}
        </h3>
        <p className="mt-1 text-sm text-zinc-300">
          {releaseYear(movie.release_date)}
        </p>
        <span className="mt-1 inline-block text-xs font-medium text-violet-300 group-hover:underline">
          View details →
        </span>
      </button>
    </li>
  ))}
</ul>

                  {data.total_pages > 1 && ( 
<nav
  aria-label="Results pages"
  className="mt-10 flex flex-nowrap items-center justify-center gap-1 overflow-x-auto border-t border-white/10 pt-6 pb-2 sm:gap-2"
>
  <button
    onClick={() => changePage(page - 1)}
    disabled={page <= 1}
    className="whitespace-nowrap rounded-lg border border-zinc-600 px-2 py-1.5 text-xs font-medium hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 sm:px-4 sm:py-2 sm:text-sm"
  >
    ← Prev
  </button>

  <div className="flex items-center justify-center gap-1 sm:gap-2">
    {searchPageWindowStart > 1 && (
      <>
        <button
          onClick={() => changePage(1)}
          className="rounded-lg border border-zinc-600 px-2 py-1.5 text-xs font-medium hover:bg-white/10 sm:px-3 sm:py-2 sm:text-sm"
        >
          1
        </button>
        {searchPageWindowStart > 2 && (
          <span className="px-0.5 text-xs text-zinc-400 sm:px-1 sm:text-sm">…</span>
        )}
      </>
    )}

    {visibleSearchPageNumbers.map(pageNumber => (
      <button
        key={pageNumber}
        onClick={() => changePage(pageNumber)}
        aria-current={page === pageNumber ? "page" : undefined}
        className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition sm:px-3 sm:py-2 sm:text-sm ${
          page === pageNumber
            ? "border-violet-400 bg-violet-600 text-white"
            : "border-zinc-600 text-zinc-300 hover:bg-white/10"
        }`}
      >
        {pageNumber}
      </button>
    ))}

    {searchPageWindowStart + visibleSearchPageNumbers.length - 1 < totalSearchPages && (
      <>
        {searchPageWindowStart + visibleSearchPageNumbers.length < totalSearchPages && (
          <span className="px-0.5 text-xs text-zinc-400 sm:px-1 sm:text-sm">…</span>
        )}
        <button
          onClick={() => changePage(totalSearchPages)}
          className="rounded-lg border border-zinc-600 px-2 py-1.5 text-xs font-medium hover:bg-white/10 sm:px-3 sm:py-2 sm:text-sm"
        >
          {totalSearchPages}
        </button>
      </>
    )}
  </div>

  <button
    onClick={() => changePage(page + 1)}
    disabled={page >= totalSearchPages}
    className="whitespace-nowrap rounded-lg border border-zinc-600 px-2 py-1.5 text-xs font-medium hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 sm:px-4 sm:py-2 sm:text-sm"
  >
    Next →
  </button>
</nav>
)}
 
                </>
              ) : <div className="mx-auto max-w-md py-20 text-center"><div className="text-4xl" aria-hidden="true">🔎</div><h2 className="mt-4 text-xl font-semibold">No movies found</h2><p className="mt-2 text-sm text-zinc-300">Try another title or check your spelling.</p></div>}
            </section>
          )}
        </div>

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs leading-6 text-zinc-300">This product uses the TMDB API but is not endorsed or certified by TMDB. <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">Movie data from TMDB</a>.</footer>
      </div>

      
      {selectedId !== null && (
        <div
          className="movie-details-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeDetails();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="movie-dialog-title"
            tabIndex={-1}
            className="movie-details-panel max-h-[90dvh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/15 bg-[#15121d] shadow-2xl outline-none"
          >
            <div 
              className="relative flex min-h-[200px] items-start justify-between gap-4 overflow-hidden bg-cover bg-top p-5 sm:min-h-[320px] sm:p-6"
              style={{
                backgroundImage: details?.backdrop_path
                  ? `linear-gradient(to bottom, rgba(21,18,29,0.1) 0%, rgba(21,18,29,0.7) 50%, #15121d 100%), url(https://image.tmdb.org/t/p/w1280${details.backdrop_path})`
                  : "linear-gradient(135deg, #292238, #15121d)",
              }}
            >
              <h2
                id="movie-dialog-title"
                className="relative z-10 mt-auto text-2xl font-bold text-white drop-shadow-lg sm:text-3xl"
              >
                {details?.title ?? "Movie details"}
              </h2>

              <button
                autoFocus
                onClick={closeDetails}
                aria-label="Close movie details"
                className="relative z-10 rounded-lg border border-white/30 bg-black/30 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
              >
                ✕
              </button>
            </div>

            {detailsLoading && (
              <p role="status" className="text-zinc-300">
                Loading movie details…
              </p>
            )}

            {detailsError && (
              <div role="alert" className="rounded-lg bg-rose-900/30 p-4 text-rose-100">
                {detailsError}
              </div>
            )}

            {details && (
              <div className="grid gap-6 px-5 pb-7 pt-2 sm:grid-cols-[220px_1fr] sm:gap-8 sm:px-7 sm:pb-9 sm:pt-3">
                <div className="relative z-10 mx-auto aspect-[2/3] w-full max-w-[220px] overflow-hidden rounded-xl border border-white/15 shadow-2xl shadow-black/60 sm:mx-0 sm:w-full">
                  <Poster movie={details} size="w500" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold tracking-wide text-zinc-300">
                    {releaseYear(details.release_date)}
                    {details.runtime ? ` · ${details.runtime} min` : ""}
                  </p>

                  <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-4 py-2.5 text-sm font-semibold text-amber-200">
                    <span aria-hidden="true">★</span>
                    {Number.isFinite(details.vote_average) && details.vote_average > 0
                      ? `${details.vote_average.toFixed(1)}/10 TMDB rating`
                      : "Not rated yet"}
                  </p>

                  {details.genres?.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {details.genres.map(genre => (
                        <span
                          key={genre.id}
                          className="rounded-full border border-violet-400/25 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-violet-200"
                        >
                          {genre.name}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(details)}
                    aria-pressed={watchlist.some(movie => movie.id === details.id)}
                    className="mt-6 w-full rounded-xl border border-violet-400/50 bg-violet-500/20 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-950/30 transition hover:border-violet-300 hover:bg-violet-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 sm:w-auto"
                  >
                    {watchlist.some(movie => movie.id === details.id)
                      ? "♥ Remove from Watchlist"
                      : "♡ Add to Watchlist"}
                  </button>

                  {details.tagline && (
                    <p className="mt-6 border-l-2 border-violet-400/50 pl-4 text-sm italic leading-7 text-zinc-300">
                      “{details.tagline}”
                    </p>
                  )}

                  <div className="mt-7 rounded-xl border border-white/10 bg-black/20 p-5">
                    <h3 className="mb-3 text-sm font-bold uppercase tracking-widest text-violet-300">
                      Overview
                    </h3>
                    <p className="text-[15px] leading-7 text-zinc-300">
                      {details.overview || "No overview is available for this movie yet."}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
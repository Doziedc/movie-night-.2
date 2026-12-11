import { NextResponse } from "next/server";

const API_ROOT = "https://api.themoviedb.org/3";

export async function tmdbRequest(path: string, params?: URLSearchParams) {
  const token = process.env.TMDB_ACCESS_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (!token && !key) {
    return NextResponse.json(
      { error: "Movie search isn't configured yet. Add your TMDB credentials to .env.local." },
      { status: 503 },
    );
  }

  const url = new URL(`${API_ROOT}${path}`);
  if (params) params.forEach((value, name) => url.searchParams.set(name, value));
  if (!token && key) url.searchParams.set("api_key", key);

  try {
    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}`, accept: "application/json" } : { accept: "application/json" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(10000),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok || !json) {
      return NextResponse.json(
        { error: response.status === 429 ? "Too many requests. Please try again shortly." : "Movie information is temporarily unavailable. Please try again." },
        { status: response.status === 429 ? 429 : 502 },
      );
    }
    return NextResponse.json(json);
  } catch {
    return NextResponse.json({ error: "Couldn't connect to the movie service. Please try again." }, { status: 502 });
  }
}

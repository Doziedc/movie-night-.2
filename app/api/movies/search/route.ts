import { NextRequest, NextResponse } from "next/server";
import { tmdbRequest } from "../../../../lib/tmdb";

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("query") ?? "").trim();
  const rawPage = Number(request.nextUrl.searchParams.get("page") ?? "1");
  if (!query || query.length > 100 || !Number.isInteger(rawPage) || rawPage < 1 || rawPage > 500) {
    return NextResponse.json({ error: "Enter a movie title (up to 100 characters) and a valid page." }, { status: 400 });
  }
  return tmdbRequest("/search/movie", new URLSearchParams({ query, page: String(rawPage), include_adult: "false" }));
}

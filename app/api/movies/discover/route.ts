
import { NextRequest, NextResponse } from "next/server";
import { tmdbRequest } from "../../../../lib/tmdb";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const rawPage = Number(params.get("page") ?? "1");
  const genre = params.get("with_genres") ?? "";
  const year = params.get("primary_release_year") ?? "";
  const rating = params.get("vote_average.gte") ?? "";
  const sortBy = params.get("sort_by") ?? "popularity.desc";

  const allowedSorts = [
    "popularity.desc",
    "popularity.asc",
    "vote_average.desc",
    "vote_average.asc",
    "primary_release_date.desc",
    "primary_release_date.asc",
  ];

  if (
    !Number.isInteger(rawPage) ||
    rawPage < 1 ||
    rawPage > 500
  ) {
    return NextResponse.json(
      { error: "Invalid page number." },
      { status: 400 }
    );
  }

  if (genre && !/^\d+$/.test(genre)) {
    return NextResponse.json(
      { error: "Invalid genre." },
      { status: 400 }
    );
  }

  if (
    year &&
    (!/^\d{4}$/.test(year) ||
      Number(year) < 1870 ||
      Number(year) > 2100)
  ) {
    return NextResponse.json(
      { error: "Invalid release year." },
      { status: 400 }
    );
  }

  if (
    rating &&
    (!/^(10|[0-9](\.\d+)?)$/.test(rating) ||
      Number(rating) < 0 ||
      Number(rating) > 10)
  ) {
    return NextResponse.json(
      { error: "Rating must be between 0 and 10." },
      { status: 400 }
    );
  }

  if (!allowedSorts.includes(sortBy)) {
    return NextResponse.json(
      { error: "Invalid sorting option." },
      { status: 400 }
    );
  }

  const discoverParams = new URLSearchParams({
    page: String(rawPage),
    sort_by: sortBy,
    include_adult: "false",
  });

  if (genre) discoverParams.set("with_genres", genre);
  if (year) discoverParams.set("primary_release_year", year);
  if (rating) discoverParams.set("vote_average.gte", rating);

  return tmdbRequest("/discover/movie", discoverParams);
}

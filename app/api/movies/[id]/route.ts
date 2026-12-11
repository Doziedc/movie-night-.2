import { NextResponse } from "next/server";
import { tmdbRequest } from "../../../../lib/tmdb";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,12}$/.test(id)) return NextResponse.json({ error: "Invalid movie ID." }, { status: 400 });
  return tmdbRequest(`/movie/${id}`);
}


import { tmdbRequest } from "../../../../lib/tmdb";

export async function GET() {
  return tmdbRequest("/movie/upcoming", new URLSearchParams({
    page: "1",
    region: "US",
  }));
}

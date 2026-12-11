
import { tmdbRequest } from "../../../../lib/tmdb";

export async function GET() {
  return tmdbRequest("/trending/movie/week");
}

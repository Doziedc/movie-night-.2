import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Movie Night | Find Your Next Movie",
  description: "Search movies, browse posters and release years, and explore ratings, genres, and movie details powered by TMDB.",
  applicationName: "Movie Night",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

import { Injectable } from '@angular/core';
import { BehaviorSubject, forkJoin } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Movie } from '../models/movie.model';

@Injectable({ providedIn: 'root' })
export class MovieService {
  private moviesSource = new BehaviorSubject<Movie[]>([]);
  movies$ = this.moviesSource.asObservable();
  private searchActiveSource = new BehaviorSubject<boolean>(false);
  searchActive$ = this.searchActiveSource.asObservable();
  private showWatchListSource = new BehaviorSubject<boolean>(false);
showWatchList$ = this.showWatchListSource.asObservable();
    private watchListMoviesSource = new BehaviorSubject<Movie[]>([]);
  watchListMovies$ = this.watchListMoviesSource.asObservable();
  constructor(private http: HttpClient) {}

  // ------------------------------
  // Appels API
  // ------------------------------
  private fetchMoviesByTitle(query: string) {
    return this.http.get<{ results: Movie[] }>(
      `http://localhost:3000/api/movies/search?query=${query}`
    );
  }

  private fetchMoviesByPerson(query: string) {
    return this.http.get<{
      movies: { as_actor: Movie[]; as_director: Movie[] };
    }>(`http://localhost:3000/api/movies/by-person?name=${query}`);
  }

  // ------------------------------
  // Fonction publique
  // ------------------------------
  searchMovies(query: string, selectedGenres?: { [key: number]: boolean }) {
    const q = query.trim();
    if (!q) {
      this.searchActiveSource.next(false);
      // Charger films populaires
      this.http.get<{ results: Movie[] }>('http://localhost:3000/api/movies/popular')
        .subscribe(res => this.moviesSource.next(res.results || []));
      return;
    }

    this.searchActiveSource.next(true);

    forkJoin([
      this.http.get<{ results: Movie[] }>(`http://localhost:3000/api/movies/search?query=${q}`),
      this.http.get<{ movies: { as_actor: Movie[]; as_director: Movie[] } }>(`http://localhost:3000/api/movies/by-person?name=${q}`)
    ]).subscribe({
      next: ([movieRes, personRes]) => {
        let movies: Movie[] = movieRes.results || [];
        if (personRes.movies?.as_actor) movies = movies.concat(personRes.movies.as_actor);
        if (personRes.movies?.as_director) movies = movies.concat(personRes.movies.as_director);

        if (selectedGenres) {
          const selectedIds = Object.keys(selectedGenres)
            .filter(id => selectedGenres[+id])
            .map(id => +id);
          if (selectedIds.length) {
            movies = movies.filter(m => m.genre_ids?.some(gid => selectedIds.includes(gid)));
          }
        }

        // Supprimer doublons
        const seen = new Set<number>();
        movies = movies.filter(m => {
          if (seen.has(m.id)) return false;
          seen.add(m.id);
          return true;
        });

        this.moviesSource.next(movies);
      },
      error: () => this.moviesSource.next([])
    });
  }
showUserWatchList(userId: number) {
  // Appelle l'API
  this.http.get<any[]>(`http://localhost:3000/api/watchList/${userId}`)
    .subscribe({
      next: items => {
        // Mappe les items vers le type Movie
        const mapped: Movie[] = items.map(item => ({
          id: item.FilmId,
          title: item.Title || '',
          poster_path: item.PosterPath || '',
          release_date: (item.release_date || item.AddedAt || '').toString(),
          overview: ''
        }));
        this.watchListMoviesSource.next(mapped);
        this.showWatchListSource.next(true);
      },
      error: () => {
        this.watchListMoviesSource.next([]);
        this.showWatchListSource.next(true);
      }
    });
}
  loadUserWatchList(userId: number) {
  this.http.get<Movie[]>(`http://localhost:3000/api/watchList/${userId}`)
    .subscribe({
      next: movies => this.watchListMoviesSource.next(movies || []),
      error: () => this.watchListMoviesSource.next([])
    });
}
hideWatchList() {
  this.showWatchListSource.next(false);
}
showWatchList(userId: number) {
  this.loadUserWatchList(userId);
}
  getGenres() {
    return this.http.get<{ genres: { id: number; name: string }[] }>(
      'http://localhost:3000/api/genres'
    );
  }
}

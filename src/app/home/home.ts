import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { MovieService } from '../services/movie.service';
import { Movie } from '../models/movie.model';
import { WatchListService } from '../services/watchList.service';





@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
       MatMenuModule,
    MatCheckboxModule,
    
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
})
export class Home {
  movies: Movie[] = [];
popularMovies: Movie[] = [];       // Films populaires par défaut
upcomingMovies: Movie[] = [];      // Films à venir
searchResults: Movie[] = [];       // Résultats de recherche
showWatchList: boolean = false; // si vrai, on affiche la watchlist au lieu des films populaires
watchListMovies: Movie[] = []; // films de la watchlist
searchQuery: string = '';
genres: any[] = [];
selectedGenres: { [key: number]: boolean } = {};
searchActive: boolean = false;
  constructor(
    private http: HttpClient,
    private router: Router,
    private movieService: MovieService,
    private watchListService: WatchListService
) {}

  ngOnInit(): void {
      this.onGenreChange()
    this.getPopularMovies();
    this.getUpcomingMovies();
   this.movieService.movies$.subscribe(movies => {
      if (!this.showWatchList) this.movies = movies;
    });

    // S'abonner à la WatchList
 this.movieService.watchListMovies$.subscribe(watchListMovies => {
  this.watchListMovies = watchListMovies;
});

this.movieService.watchListMovies$.subscribe(watchListMovies => {
    this.watchListMovies = watchListMovies;
    // Si le flag est vrai, afficher ces films
    if (this.showWatchList) {
      this.movies = this.watchListMovies;
    }
  });

  // S'abonner au flag showWatchList
  this.movieService.showWatchList$.subscribe(show => {
    this.showWatchList = show;
    this.movies = show ? this.watchListMovies : this.popularMovies;
  });

    this.movieService.movies$.subscribe(movies => this.popularMovies = movies);
    this.movieService.searchActive$.subscribe(active => this.searchActive = active);

//      this.movieService.movies$.subscribe(movies => {
//   this.popularMovies = movies;
// });
  }
 showUserWatchList(userId: number) {
    this.showWatchList = true;
    this.movieService.loadUserWatchList(userId);
  }
  getPopularMovies() {
    this.http.get<any>('http://localhost:3000/api/movies/popular')
   .subscribe(res => {
  this.popularMovies = res.results;
  console.log(res);
});
 }
  getUpcomingMovies() {
    this.http.get<any>('http://localhost:3000/api/movies/upcoming')
      .subscribe(res => this.upcomingMovies = res.results);
  }

  goToDetails(id: number) {
    this.router.navigate(['/movie', id]); // navigue vers /movie/:id
  }




  getImageUrl(path: string) {
    return `https://image.tmdb.org/t/p/w500${path}`;
  }


onGenreChange() {
   this.http.get<any>('http://localhost:3000/api/genres').subscribe(data => {
    // TA ROUTE => data.genres
    this.genres = data.genres;

    // on initialise l’objet des checkbox
    this.genres.forEach(g => {
      this.selectedGenres[g.id] = false;
    });
  });
}


loadUserWatchList(userId: number) {
this.watchListService.getWatchList(userId).subscribe({
  next: (items) => {
    this.watchListMovies = items.map(item => ({
      id: item.FilmId,
      title: item.title || '',
      poster_path: item.posterPath || '',
      release_date: (item.release_date || item.AddedAt || '').toString(), // garantit un string
      overview: '' // optionnel
    }));
    this.showWatchList = true;
    console.log(' this.watchListMovies', this.watchListMovies)
  },
  error: (err) => console.error('Erreur chargement WatchList:', err)
});

}



}
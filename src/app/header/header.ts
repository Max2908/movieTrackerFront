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
import { forkJoin } from 'rxjs';
import { MovieService } from '../services/movie.service';
import { MatIconModule } from '@angular/material/icon';


interface Movie {
  id: number;
  title: string;
  poster_path: string;
  release_date: string;
  overview: string;
}



@Component({
  selector: 'app-header',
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
    MatIconModule
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
popularMovies: Movie[] = [];
  searchQuery: string = '';

 showGenres: boolean = false;
genres: any[] = [];
selectedGenres: { [key: number]: boolean } = {};


  constructor(
    private http: HttpClient,
  private router: Router,
  private movieService: MovieService
) {}


ngOnInit(){
 this.loadGenres();
}

loadGenres() {
  this.movieService.getGenres().subscribe({
    next: (res) => {
      this.genres = res.genres;
      // Initialiser l’état des checkbox
      this.genres.forEach(g => this.selectedGenres[g.id] = false);
    },
    error: (err) => console.error("Erreur chargement genres:", err)
  });
}
searchMovies() {
   this.movieService.searchMovies(this.searchQuery, this.selectedGenres);
   this.showGenres = false
}


onGenreChange() {
  this.movieService.searchMovies(this.searchQuery, this.selectedGenres);
}

toggleGenre(genreId: number) {
  this.selectedGenres[genreId] = !this.selectedGenres[genreId];
  this.movieService.searchMovies(this.searchQuery, this.selectedGenres);
}

 goToWatchList() {
  const userId = 2;
  this.movieService.showUserWatchList(userId);
  this.router.navigate(['/']); // reste sur Home
}
goHome() {
  // Réinitialiser la barre de recherche et les genres
  this.searchQuery = '';
  Object.keys(this.selectedGenres).forEach(id => this.selectedGenres[+id] = false);
  this.showGenres = false;
   this.movieService.hideWatchList();
  // Naviguer vers home et relancer une recherche vide
  this.router.navigate(['/']).then(() => {
    this.searchMovies(); // recharge tous les films populaires ou par défaut
  });
}




}

import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommentService } from '../services/comment.service';
import { MovieComment } from '../models/comment.model';
import { FormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { WatchListService } from '../services/watchList.service';
import { WatchListModel } from '../models/watchList.model';


interface Actor {
  name: string;
  profile_path?: string;
  character?: string;
}


@Component({
  selector: 'app-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './details.html',
  styleUrls: ['./details.scss'],
})
export class Details {
  private _snackBar = inject(MatSnackBar);
  cast: Actor[] = [];
  movie: any;
  trailerUrl: SafeResourceUrl | null = null;
  director: string | null = null;
  actors: Actor[] = [];
  watchList: WatchListModel[] = [];
  isWatchList: boolean = false; // par défaut pas en favori
  comments: MovieComment [] = [];
  comment : string = '';
hasEdited: boolean = false;
  
  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private sanitizer: DomSanitizer,
    private commentService: CommentService,
      private watchListService: WatchListService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.getMovieDetails(id);
      this.loadComments(+id);
 
    }
  }


loadWatchList(userId: number) {
  this.watchListService.getWatchList(userId).subscribe({
    next: (items: WatchListModel[]) => {
      this.watchList = items;
      console.log("WatchList chargée :", this.watchList);
      console.log("this.movie :", this.movie);

      // si movie est déjà chargé, on peut vérifier directement
      
        this.isWatchList = this.watchList.some(w => w.FilmId === this.movie.id);
        console.log("déjà dans la watchList", this.isWatchList)
        console.log(this.movie.id)
        console.log()
      
    },
    error: (err) => console.error("Erreur chargement WatchList :", err)
  });
}





  getMovieDetails(id: string) {
    this.http.get<any>(`http://localhost:3000/api/movies/detail/${id}?append_to_response=videos`)
      .subscribe(res => {
        this.movie = res;
     this.loadWatchList(2);
        // Récupération du trailer YouTube
        const videos = res.videos?.results || [];
        const trailer = videos.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube');
        if (trailer) {
          this.trailerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
            `https://www.youtube.com/embed/${trailer.key}`
          );
        }

        // Appel séparé pour le réalisateur
           this.http.get<{ cast: Actor[], crew: any[]  }>(`http://localhost:3000/api/movies/${id}/credits`)
            .subscribe(credits => {
                const director = credits.crew.find(p => p.job === 'Director');
              this.director = director ? director.name : 'Inconnu';
               this.actors = credits.cast.slice(0, 10);
            });
      });


  }
toggleWatchList() {
  if (!this.movie) return;
console.log(this.movie)
  const payload: WatchListModel = {
    userId: 2, // remplacer par l'ID utilisateur réel si connecté
    FilmId: this.movie.id,
    title: this.movie.title,
    release_date: this.movie.release_date,
    posterPath: this.movie.poster_path
  };

  if (!this.isWatchList) {
    // Ajouter à la watchList
    this.watchListService.addToWatchList(payload).subscribe({
      next: () => {
        this.isWatchList = true;
        this._snackBar.open(`${this.movie.title} ajouté à la liste`, '', { duration: 3000 });
      },
      error: (err) => console.error("Erreur ajout WatchList :", err)
    });
  } else {
    // Retirer de la watchList
    this.watchListService.removeFromWatchList(payload).subscribe({
      next: () => {
        this.isWatchList = false;
        this._snackBar.open(`${this.movie.title} retiré de la liste`, '', { duration: 3000 });
      },
      error: (err) => console.error("Erreur suppression WatchList :", err)
    });
  }
}
  

loadComments(movieId: number) {
  this.commentService.getComments(movieId).subscribe({
    next: (comments) => {
      this.comments = comments;
      this.comment = comments[0]?.CommentText
      console.log("Commentaires reçus :", this.comments[0]?.CommentText);
      console.log("comment :", this.comment);
    },
    error: (err) => console.error("Erreur chargement commentaires :", err)
  });
}
saveComment() {
  if (!this.comment || !this.movie) return;

  // 1. Chercher un commentaire existant
  const existing = this.comments.length > 0 ? this.comments[0] : null;
  console.log(existing, 'existing')

  const payload = {
    filmId: this.movie.id,
    author: 2,
    CommentText: this.comment,
    title: this.movie.title,
    posterPath: this.movie.poster_path
  };

  if (existing !== null && existing !== undefined) {
    // 2. PUT si un commentaire existe
    this.commentService.updateComment(existing.Id, payload).subscribe({
      next: (updated) => {
        console.log("Commentaire mis à jour :", updated);
        existing.CommentText = this.comment; // maj côté front
         this.hasEdited = false; 
         this._snackBar.open('Commentaire ajouté', '', {
  duration: 3000
});
      },
      error: (err) => console.error("Erreur update :", err)
    });
  } else {
    // 3. POST si aucun commentaire n’existe
    this.commentService.addComment(payload).subscribe({
      next: (created) => {
        console.log("Commentaire créé :", created);
        this.comments.unshift(created); // tu ajoutes en local
         this.hasEdited = false; 
         this._snackBar.open('Commentaire créé', '', {
  duration: 3000
});
      },
      error: (err) => console.error("Erreur création :", err)
    });
  }
  
}



}

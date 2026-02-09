import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MovieComment } from '../models/comment.model';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private apiUrl = 'http://localhost:3000/api/comments';

  constructor(private http: HttpClient) {}

  // Récupérer tous les commentaires d'un film
  getComments(filmId: number): Observable<MovieComment []> {
    return this.http.get<MovieComment []>(`${this.apiUrl}/${filmId}`);
  }

  // Ajouter un commentaire
 // Ajouter un commentaire
addComment(comment: { filmId: number; author: number; CommentText: string, title: string,posterPath: string;  }): Observable<MovieComment> {
  const url = `${this.apiUrl}/${comment.filmId}`; // ajoute le filmId dans l'URL
  return this.http.post<MovieComment>(url, {
    filmId: comment.filmId,
    userId: comment.author,
    CommentText: comment.CommentText,
    title: comment.title,
    posterPath : comment.posterPath    
  });
}

updateComment(id: number, comment: { filmId: number; author: number; CommentText: string, title: string }): Observable<MovieComment> {
  const url = `${this.apiUrl}/${comment.filmId}/${id}`;
  return this.http.put<MovieComment>(url, {
    filmId: comment.filmId,
    userId: comment.author,
    CommentText: comment.CommentText,
    title: comment.title
  });
}

  // Supprimer un commentaire
  deleteComment(commentId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${commentId}`);
  }
}

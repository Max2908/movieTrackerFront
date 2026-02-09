// watchlist.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WatchListModel } from '../models/watchList.model';



@Injectable({
  providedIn: 'root'
})
export class WatchListService {
  private apiUrl = 'http://localhost:3000/api/watchList';

  constructor(private http: HttpClient) {}

  // Récupérer tous les films de la watchList d'un utilisateur
  getWatchList(userId: number): Observable<WatchListModel[]> {
    return this.http.get<WatchListModel[]>(`${this.apiUrl}/${userId}`);
  }

  // Ajouter un film à la watchList
  addToWatchList(item: { userId: number; FilmId: number; title?: string,release_date:string; posterPath: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/add`, {
      userId: item.userId,
      filmId: item.FilmId,
      title: item.title,
      release_date: item.release_date,
      posterPath: item.posterPath
    });
  }

  // Retirer un film de la watchList
  removeFromWatchList(item: { userId: number; FilmId: number }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/remove`, {
      userId: item.userId,
      filmId: item.FilmId
    });
  }
}

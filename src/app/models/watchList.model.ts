// watchlist.model.ts
export interface WatchListModel {
  userId: number;
  FilmId: number;
  release_date: string;
  posterPath: string;
  title?: string;     // facultatif, utile si tu crées le film côté backend
  AddedAt?: string; // date d'ajout dans la watchList
}

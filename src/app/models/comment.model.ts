export interface MovieComment  {
  Id: number;
  filmId: number;
  author: string;
  CommentText: string;
  createdAt: string; // ou Date selon ton backend
}
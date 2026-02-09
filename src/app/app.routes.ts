import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Details } from './details/details';

export const routes: Routes = [
  { path: '', component: Home }, // page d’accueil
  { path: 'movie/:id', component: Details } // page détail
];
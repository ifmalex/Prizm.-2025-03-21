import { Routes } from '@angular/router';
export const routes: Routes = [
  {
    path: '',
    title: 'Каталог — Аккордник',
    loadComponent: () => import('./catalog').then((m) => m.Catalog),
  },
  {
    path: 'favorites',
    title: 'Избранное — Аккордник',
    data: { favorites: true },
    loadComponent: () => import('./catalog').then((m) => m.Catalog),
  },
  {
    path: 'song/:id',
    title: 'Аккорды — Аккордник',
    loadComponent: () => import('./song-page').then((m) => m.SongPage),
  },
  { path: '**', redirectTo: '' },
];

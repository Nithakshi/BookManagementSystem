import { Routes } from '@angular/router';
import { DashboardPage } from './pages/dashboard.page';
import { AddBookPage } from './pages/add-book.page';
import { BookDetailsPage } from './pages/book-details.page';

export const routes: Routes = [
  { path: '', component: DashboardPage },
  { path: 'add-book', component: AddBookPage },
  { path: 'book/:id', component: BookDetailsPage },
  { path: '**', redirectTo: '' },
];

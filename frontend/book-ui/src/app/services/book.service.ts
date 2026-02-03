import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Book } from '../model/book';

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly API_BASE = 'http://localhost:5185/api/Books';

  private booksSubject = new BehaviorSubject<Book[]>([]);
  books$ = this.booksSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadAll(): Observable<Book[]> {
    return this.http.get<Book[]>(this.API_BASE).pipe(
      tap((books) => this.booksSubject.next(books ?? []))
    );
  }

  getById(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.API_BASE}/${id}`);
  }

  create(payload: Omit<Book, 'id'>): Observable<Book> {
    return this.http.post<Book>(this.API_BASE, payload).pipe(
      tap(() => { this.loadAll().subscribe(); })
    );
  }

  update(id: number, payload: Omit<Book, 'id'>): Observable<void> {
    return this.http.put<void>(`${this.API_BASE}/${id}`, payload).pipe(
      tap(() => { this.loadAll().subscribe(); })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE}/${id}`).pipe(
      tap(() => { this.loadAll().subscribe(); })
    );
  }
}

import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription, filter } from 'rxjs';

import { Book } from '../model/book';
import { BookService } from '../services/book.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
  <div class="card">
    <div class="dash-top">
      <div class="dash-left">
        <div class="dash-title">Dashboard</div>
      </div>

      <div class="dash-right">
        <select class="select" [value]="selectedCategory" (change)="onCategory($event)">
          <option value="">All Categories</option>
          <option *ngFor="let c of categories" [value]="c">{{ c }}</option>
        </select>

        <div class="search">
          <span class="search-ico">🔍</span>
          <input class="search-input" [value]="searchText" (input)="onSearch($event)" placeholder="Search Books"/>
        </div>
      </div>
    </div>

    <div class="muted" *ngIf="loading">Loading books...</div>
    <div class="err" *ngIf="error">{{ error }}</div>

    <div class="grid" *ngIf="!loading">
      <div class="book-card" *ngFor="let b of filteredBooks" (click)="openDetails(b)">
        <div class="cover">
          <img *ngIf="b.coverImageBase64" [src]="b.coverImageBase64" alt="cover"/>
          <div class="no-cover" *ngIf="!b.coverImageBase64">No Cover</div>
        </div>

        <div class="meta">
          <div class="title">{{ b.title }}</div>
          <div class="author">By {{ b.author }}</div>
          <div class="cat">Category: {{ b.category }}</div>

          <div class="icons" (click)="$event.stopPropagation()">
            <button class="icon-btn" title="Edit" (click)="openEdit(b)">✎</button>
            <button class="icon-btn danger" title="Delete" (click)="askDelete(b)">🗑</button>
          </div>
        </div>
      </div>
    </div>

    <div class="muted" *ngIf="!loading && filteredBooks.length === 0">No books found.</div>
  </div>

  <!-- DELETE CONFIRM MODAL -->
  <div class="modal-backdrop" *ngIf="deleteTarget">
    <div class="modal">
      <div class="modal-title">Delete Book</div>
      <div class="modal-body">
        Are you sure you want to delete "<b>{{ deleteTarget.title }}</b>"?
      </div>
      <div class="modal-actions">
        <button class="btn danger" (click)="confirmDelete()">Delete</button>
        <button class="btn" (click)="deleteTarget=null">Cancel</button>
      </div>
    </div>
  </div>

  <!-- EDIT MODAL -->
  <div class="modal-backdrop" *ngIf="editTarget">
    <div class="modal wide">
      <div class="modal-title">Edit Book</div>

      <form class="form" [formGroup]="editForm" (ngSubmit)="saveEdit()">
        <div class="form-grid">
          <div class="field">
            <label>Title *</label>
            <input class="input" formControlName="title" />
            <div class="err" *ngIf="e('title')">Title is required</div>
          </div>

          <div class="field">
            <label>Author *</label>
            <input class="input" formControlName="author" />
            <div class="err" *ngIf="e('author')">Author is required</div>
          </div>

          <div class="field">
            <label>ISBN *</label>
            <input class="input" formControlName="isbn" />
            <div class="err" *ngIf="e('isbn')">ISBN is required</div>
          </div>

          <div class="field">
            <label>Published Date *</label>
            <input class="input" type="date" formControlName="publicationDate" />
            <div class="err" *ngIf="e('publicationDate')">Date is required</div>
          </div>

          <div class="field">
            <label>Category *</label>
            <input class="input" formControlName="category" />
            <div class="err" *ngIf="e('category')">Category is required</div>
          </div>

          <div class="field">
            <label>Change Cover (optional)</label>
            <input class="input" type="file" accept="image/*" (change)="onEditFile($event)" />
            <div class="muted small">Leave empty to keep current cover.</div>
          </div>

          <div class="field full">
            <label>Description</label>
            <textarea class="input textarea" formControlName="description"></textarea>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn primary" type="submit" [disabled]="editForm.invalid || savingEdit">
            {{ savingEdit ? 'Saving...' : 'Save Changes' }}
          </button>
          <button class="btn" type="button" (click)="closeEdit()">Cancel</button>
        </div>
      </form>
    </div>
  </div>
  `,
})
export class DashboardPage implements OnInit, OnDestroy {
  loading = true;
  error = '';

  books: Book[] = [];
  filteredBooks: Book[] = [];
  categories: string[] = [];

  selectedCategory = '';
  searchText = '';

  deleteTarget: Book | null = null;

  editTarget: Book | null = null;
  savingEdit = false;
  editCoverBase64: string | undefined;

  editForm!: FormGroup;

  private subBooks?: Subscription;
  private subNav?: Subscription;

  constructor(private api: BookService, private router: Router, private fb: FormBuilder) {
    this.editForm = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      isbn: ['', Validators.required],
      publicationDate: ['', Validators.required],
      category: ['', Validators.required],
      description: [''],
    });
  }

  ngOnInit(): void {
    this.subBooks = this.api.books$.subscribe((books) => {
      this.books = books ?? [];
      this.categories = Array.from(new Set(this.books.map((b) => b.category))).sort();
      this.applyFilters();
    });

    this.subNav = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        const url = e.urlAfterRedirects;
        if (url === '/' || url === '') {
          this.reload();
        }
      });

    // first load
    this.reload();
  }

  ngOnDestroy(): void {
    this.subBooks?.unsubscribe();
    this.subNav?.unsubscribe();
  }

  reload() {
    this.loading = true;
    this.error = '';
    this.api.loadAll().subscribe({
      next: () => (this.loading = false),
      error: () => {
        this.error = 'Failed to load books. Check API URL / CORS.';
        this.loading = false;
      },
    });
  }

  onCategory(e: Event) {
    this.selectedCategory = (e.target as HTMLSelectElement).value;
    this.applyFilters();
  }

  onSearch(e: Event) {
    this.searchText = (e.target as HTMLInputElement).value;
    this.applyFilters();
  }

  applyFilters() {
    const cat = this.selectedCategory.trim().toLowerCase();
    const q = this.searchText.trim().toLowerCase();

    this.filteredBooks = this.books.filter((b) => {
      const catOk = !cat || (b.category ?? '').toLowerCase() === cat;
      const qOk = !q || (b.title ?? '').toLowerCase().includes(q);
      return catOk && qOk;
    });
  }

  openDetails(b: Book) {
    this.router.navigate(['/book', b.id]);
  }

  askDelete(b: Book) {
    this.deleteTarget = b;
  }

  confirmDelete() {
    if (!this.deleteTarget) return;
    const id = this.deleteTarget.id;

    this.api.delete(id).subscribe({
      next: () => {
        this.deleteTarget = null;
        this.reload();
      },
      error: () => {
        this.deleteTarget = null;
        this.reload();
      },
    });
  }

  openEdit(b: Book) {
    this.editTarget = b;
    this.editCoverBase64 = undefined;

    this.editForm.patchValue({
      title: b.title,
      author: b.author,
      isbn: b.isbn,
      publicationDate: b.publicationDate,
      category: b.category,
      description: b.description,
    });
  }

  closeEdit() {
    this.editTarget = null;
    this.editCoverBase64 = undefined;
  }

  onEditFile(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => (this.editCoverBase64 = String(reader.result));
    reader.readAsDataURL(file);
  }

  e(name: string) {
    const c = this.editForm.get(name);
    return !!c && c.touched && c.invalid;
  }

  saveEdit() {
    this.editForm.markAllAsTouched();
    if (this.editForm.invalid || !this.editTarget) return;

    this.savingEdit = true;
    const v = this.editForm.value;

    const payload = {
      title: v['title'],
      author: v['author'],
      isbn: v['isbn'],
      publicationDate: v['publicationDate'],
      category: v['category'],
      description: v['description'] ?? '',
      coverImageBase64: this.editCoverBase64 ?? this.editTarget.coverImageBase64,
    };

    this.api.update(this.editTarget.id, payload as any).subscribe({
      next: () => {
        this.savingEdit = false;
        this.closeEdit();
        this.reload();
      },
      error: () => {
        this.savingEdit = false;
      },
    });
  }
}

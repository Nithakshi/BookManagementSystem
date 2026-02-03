import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BookService } from '../services/book.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
  <div class="card">
    <div class="card-head">
      <div>
        <h2 class="h2">Add New Book</h2>
        <div class="muted">Fill all required fields *</div>
      </div>
    </div>

    <form class="form" [formGroup]="form" (ngSubmit)="submit()">
      <div class="form-grid">
        <div class="field">
          <label>Title *</label>
          <input class="input" formControlName="title" placeholder="Enter book title"/>
          <div class="err" *ngIf="req('title')">Title is required</div>
          <div class="err" *ngIf="srv('title')">{{ srv('title') }}</div>
        </div>

        <div class="field">
          <label>Author *</label>
          <input class="input" formControlName="author" placeholder="Enter author"/>
          <div class="err" *ngIf="req('author')">Author is required</div>
          <div class="err" *ngIf="srv('author')">{{ srv('author') }}</div>
        </div>

        <div class="field">
          <label>ISBN *</label>
          <input class="input" formControlName="isbn" placeholder="Digits / hyphen"/>
          <div class="err" *ngIf="req('isbn')">ISBN is required</div>
          <div class="err" *ngIf="srv('isbn')">{{ srv('isbn') }}</div>
        </div>

        <div class="field">
          <label>Published Date *</label>
          <input class="input" type="date" formControlName="publicationDate"/>
          <div class="err" *ngIf="req('publicationDate')">Published date is required</div>
          <div class="err" *ngIf="srv('publicationDate')">{{ srv('publicationDate') }}</div>
        </div>

        <div class="field">
          <label>Category *</label>
          <select class="input" formControlName="category">
            <option value="" disabled>Select category</option>
            <option *ngFor="let c of categories" [value]="c">{{ c }}</option>
          </select>
          <div class="err" *ngIf="req('category')">Category is required</div>
          <div class="err" *ngIf="srv('category')">{{ srv('category') }}</div>
        </div>

        <div class="field">
          <label>Cover Image (file)</label>
          <input class="input" type="file" accept="image/*" (change)="onFile($event)"/>
          <div class="muted small">Optional. Stored in memory as Base64.</div>
          <div class="err" *ngIf="srv('coverImageBase64')">{{ srv('coverImageBase64') }}</div>
        </div>

        <div class="field full">
          <label>Description</label>
          <textarea class="input textarea" formControlName="description" placeholder="Enter description..."></textarea>
          <div class="err" *ngIf="srv('description')">{{ srv('description') }}</div>
        </div>
      </div>

      <div class="err" *ngIf="globalError">{{ globalError }}</div>

      <div class="actions">
        <button class="btn primary" type="submit" [disabled]="saving">
          {{ saving ? 'Saving...' : 'Add Book' }}
        </button>
        <button class="btn" type="button" (click)="cancel()">Cancel</button>
      </div>
    </form>
  </div>
  `,
})
export class AddBookPage {
  saving = false;
  coverBase64: string | undefined;

  categories = ['Fiction', 'Non-Fiction', 'Kids', 'Education', 'Biography', 'History', 'Science', 'Fantasy','Business','Other'];

  form!: FormGroup;

  serverErrors: Record<string, string> = {};
  globalError = '';

  constructor(private fb: FormBuilder, private api: BookService, private router: Router) {
    this.form = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      isbn: ['', Validators.required],
      publicationDate: ['', Validators.required],
      category: ['', Validators.required],
      description: [''],
    });
  }

  req(name: string) {
    const c = this.form.get(name);
    return !!c && c.touched && c.hasError('required');
  }

  srv(name: string) {
    return this.serverErrors[name] || '';
  }

  clearServerErrors() {
    this.serverErrors = {};
    this.globalError = '';
  }

  onFile(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => (this.coverBase64 = String(reader.result));
    reader.readAsDataURL(file);
  }

  private mapServerErrors(errBody: any) {
    const errorsObj = errBody?.errors ?? errBody;

    if (!errorsObj || typeof errorsObj !== 'object') {
      this.globalError = 'Failed to add book. Please check inputs.';
      return;
    }

    const mapKey = (k: string) => {
      const key = (k || '').toLowerCase();
      if (key.includes('title')) return 'title';
      if (key.includes('author')) return 'author';
      if (key.includes('isbn')) return 'isbn';
      if (key.includes('publicationdate')) return 'publicationDate';
      if (key.includes('category')) return 'category';
      if (key.includes('description')) return 'description';
      if (key.includes('coverimagebase64')) return 'coverImageBase64';
      return '';
    };

    Object.keys(errorsObj).forEach((k) => {
      const ctrl = mapKey(k);
      const messages = Array.isArray(errorsObj[k]) ? errorsObj[k] : [String(errorsObj[k])];
      const msg = messages.filter(Boolean).join(' ');
      if (ctrl) this.serverErrors[ctrl] = msg;
    });
    Object.keys(this.serverErrors).forEach((ctrl) => this.form.get(ctrl)?.markAsTouched());

    if (!Object.keys(this.serverErrors).length) {
      this.globalError = 'Failed to add book. Please check inputs.';
    }
  }

  submit() {
    this.clearServerErrors();
    this.form.markAllAsTouched();

    if (this.form.invalid) return;

    this.saving = true;
    const v = this.form.value;

    const payload = {
      title: v['title'],
      author: v['author'],
      isbn: v['isbn'],
      publicationDate: v['publicationDate'],
      category: v['category'],
      description: v['description'] ?? '',
      coverImageBase64: this.coverBase64,
    };

    this.api.create(payload as any).subscribe({
      next: () => {
        this.saving = false;
        this.api.loadAll().subscribe({
          next: () => this.router.navigateByUrl('/'),
          error: () => this.router.navigateByUrl('/'),
        });
      },
      error: (err) => {
        this.saving = false;
        this.mapServerErrors(err?.error);
      },
    });
  }

  cancel() {
    this.router.navigateByUrl('/');
  }
}

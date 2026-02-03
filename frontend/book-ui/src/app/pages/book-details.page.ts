import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BookService } from '../services/book.service';
import { Book } from '../model/book';

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
  <div class="card" *ngIf="book; else loadingTpl">
    <div class="details">
      <div class="details-cover">
        <img *ngIf="book.coverImageBase64" [src]="book.coverImageBase64" alt="cover" />
        <div class="no-cover big" *ngIf="!book.coverImageBase64">No Cover</div>
      </div>

      <div>
        <div class="details-top">
          <h2 class="h2">{{ book.title }}</h2>
          <div class="muted">By {{ book.author }}</div>
        </div>

        <div class="kv">
          <div><b>ISBN:</b> {{ book.isbn }}</div>
          <div><b>Category:</b> {{ book.category }}</div>
          <div><b>Published:</b> {{ book.publicationDate | date:'yyyy-MM-dd' }}</div>
        </div>

        <div class="desc" *ngIf="book.description">
          <div class="label">Description</div>
          <div class="text">{{ book.description }}</div>
        </div>

        <div class="actions">
          <button class="btn" routerLink="/">Back</button>
        </div>
      </div>
    </div>
  </div>

  <ng-template #loadingTpl>
    <div class="card">
      <div class="muted">Loading book...</div>
    </div>
  </ng-template>
  `,
})
export class BookDetailsPage implements OnInit {
  book: Book | null = null;

  constructor(private route: ActivatedRoute, private api: BookService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.api.getById(id).subscribe({
      next: (b) => (this.book = b),
      error: () => (this.book = null),
    });
  }
}

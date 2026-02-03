export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publicationDate: string;
  category: string;
  description?: string | null;
  coverImageBase64?: string | null;
}

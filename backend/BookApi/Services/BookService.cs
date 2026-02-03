using BookApi.Dtos;
using BookApi.Models;

namespace BookApi.Services;

public class BookService : IBookService
{
    private static readonly List<Book> Books = new();
    private static int _nextId = 1;

    private const int MaxCoverChars = 2_000_000; // ~ 1.5–2MB

    public List<BookResponse> GetAll()
    {
        return Books
            .OrderByDescending(b => b.Id)
            .Select(MapToResponse)
            .ToList();
    }

    public BookResponse? GetById(int id)
    {
        var book = Books.FirstOrDefault(b => b.Id == id);
        return book == null ? null : MapToResponse(book);
    }

    public BookResponse Create(CreateBookRequest request)
    {

        if (Books.Any(b => b.Isbn.Equals(request.Isbn.Trim(), StringComparison.OrdinalIgnoreCase)))
            throw new InvalidOperationException("A book with this ISBN already exists.");

        ValidateCoverSize(request.CoverImageBase64);

        var book = new Book
        {
            Id = _nextId++,
            Title = request.Title.Trim(),
            Author = request.Author.Trim(),
            Isbn = request.Isbn.Trim(),
            PublicationDate = request.PublicationDate,
            Category = request.Category.Trim(),
            Description = request.Description,
            CoverImageBase64 = request.CoverImageBase64
        };

        Books.Add(book);
        return MapToResponse(book);
    }

    public bool Update(int id, UpdateBookRequest request)
    {
        var book = Books.FirstOrDefault(b => b.Id == id);
        if (book == null) return false;

        if (Books.Any(b => b.Id != id && b.Isbn.Equals(request.Isbn.Trim(), StringComparison.OrdinalIgnoreCase)))
            throw new InvalidOperationException("Another book with this ISBN already exists.");

        ValidateCoverSize(request.CoverImageBase64);

        book.Title = request.Title.Trim();
        book.Author = request.Author.Trim();
        book.Isbn = request.Isbn.Trim();
        book.PublicationDate = request.PublicationDate;
        book.Category = request.Category.Trim();
        book.Description = request.Description;
        book.CoverImageBase64 = request.CoverImageBase64;

        return true;
    }

    public bool Delete(int id)
    {
        var book = Books.FirstOrDefault(b => b.Id == id);
        if (book == null) return false;

        Books.Remove(book);
        return true;
    }

    private static BookResponse MapToResponse(Book b) => new()
    {
        Id = b.Id,
        Title = b.Title,
        Author = b.Author,
        Isbn = b.Isbn,
        PublicationDate = b.PublicationDate,
        Category = b.Category,
        Description = b.Description,
        CoverImageBase64 = b.CoverImageBase64
    };

    private static void ValidateCoverSize(string? cover)
    {
        if (!string.IsNullOrWhiteSpace(cover) && cover.Length > MaxCoverChars)
            throw new InvalidOperationException("Cover image is too large. Please upload a smaller image.");
    }
}

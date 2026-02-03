using BookApi.Dtos;

namespace BookApi.Services;

public interface IBookService
{
    List<BookResponse> GetAll();
    BookResponse? GetById(int id);
    BookResponse Create(CreateBookRequest request);
    bool Update(int id, UpdateBookRequest request);
    bool Delete(int id);
}

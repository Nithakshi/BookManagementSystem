using System.ComponentModel.DataAnnotations;

namespace BookApi.Models;

public class Book
{
    public int Id { get; set; }

    [Required, MinLength(1), MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MinLength(1), MaxLength(200)]
    public string Author { get; set; } = string.Empty;

    [Required, MinLength(10), MaxLength(17)]
    [RegularExpression(@"^[0-9-]+$", ErrorMessage = "ISBN must contain digits and hyphens only.")]
    public string Isbn { get; set; } = string.Empty;

    [Required]
    public DateTime PublicationDate { get; set; }

    [Required, MinLength(2), MaxLength(80)]
    public string Category { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? Description { get; set; }

    public string? CoverImageBase64 { get; set; }
}

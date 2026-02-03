using BookApi.Dtos;

namespace BookApi.Validation;

public static class ValidationExtensions
{
    private const int MaxCoverChars = 2_000_000; // ~1.5–2MB (string length)

    public static List<string> Validate(this CreateBookRequest request)
    {
        var errors = new List<string>();

        if (string.IsNullOrWhiteSpace(request.Title))
            errors.Add("Title is required.");

        if (string.IsNullOrWhiteSpace(request.Author))
            errors.Add("Author is required.");

        if (string.IsNullOrWhiteSpace(request.Isbn))
            errors.Add("ISBN is required.");

        if (request.PublicationDate == default)
            errors.Add("PublicationDate is required.");

        if (string.IsNullOrWhiteSpace(request.Category))
            errors.Add("Category is required.");

        if (!string.IsNullOrWhiteSpace(request.Description) && request.Description.Length > 2000)
            errors.Add("Description is too long (max 2000 characters).");

        if (!string.IsNullOrWhiteSpace(request.CoverImageBase64))
        {
            if (request.CoverImageBase64.Length > MaxCoverChars)
                errors.Add("Cover image is too large. Please upload a smaller image.");

            if (!request.CoverImageBase64.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase))
                errors.Add("Cover image must be a valid image (base64 data URL).");
        }

        return errors;
    }

    public static List<string> Validate(this UpdateBookRequest request)
    {
        var errors = new List<string>();

        if (string.IsNullOrWhiteSpace(request.Title))
            errors.Add("Title is required.");

        if (string.IsNullOrWhiteSpace(request.Author))
            errors.Add("Author is required.");

        if (string.IsNullOrWhiteSpace(request.Isbn))
            errors.Add("ISBN is required.");

        if (request.PublicationDate == default)
            errors.Add("PublicationDate is required.");

        if (string.IsNullOrWhiteSpace(request.Category))
            errors.Add("Category is required.");

        if (!string.IsNullOrWhiteSpace(request.Description) && request.Description.Length > 2000)
            errors.Add("Description is too long (max 2000 characters).");

        if (!string.IsNullOrWhiteSpace(request.CoverImageBase64))
        {
            if (request.CoverImageBase64.Length > MaxCoverChars)
                errors.Add("Cover image is too large. Please upload a smaller image.");

            if (!request.CoverImageBase64.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase))
                errors.Add("Cover image must be a valid image (base64 data URL).");
        }

        return errors;
    }
}

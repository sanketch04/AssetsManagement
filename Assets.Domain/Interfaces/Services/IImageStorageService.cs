namespace Assets.Domain.Interfaces.Services;

public interface IImageStorageService
{
    #region Public Methods

    /// <summary>Saves an uploaded image stream to disk and returns its relative URL path.</summary>
    Task<string> SaveAsync(Stream content, string extension, CancellationToken cancellationToken = default);

    /// <summary>Deletes a previously stored image file if it exists within the uploads folder.</summary>
    void Delete(string? relativePath);

    #endregion
}

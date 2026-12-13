using Assets.Domain.Interfaces.Services;

namespace Assets.Api.Services;

public sealed class LocalImageStorageService : IImageStorageService
{
    #region Fields

    private const string WebRootFolderName = "wwwroot";
    private const string RelativeFolderPrefix = "/uploads/assets/";

    private readonly IWebHostEnvironment _environment;

    #endregion

    #region Constructor

    public LocalImageStorageService(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    #endregion

    #region Public Methods

    public async Task<string> SaveAsync(Stream content, string extension, CancellationToken cancellationToken = default)
    {
        var uploadsDirectory = GetUploadsDirectory();
        Directory.CreateDirectory(uploadsDirectory);

        var fileName = $"{Guid.NewGuid():N}{extension.ToLowerInvariant()}";
        var fullPath = Path.Combine(uploadsDirectory, fileName);

        await using var fileStream = new FileStream(fullPath, FileMode.CreateNew, FileAccess.Write, FileShare.None);
        await content.CopyToAsync(fileStream, cancellationToken);

        return $"{RelativeFolderPrefix}{fileName}";
    }

    public void Delete(string? relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath))
        {
            return;
        }

        var normalized = relativePath.Replace('\\', '/').Trim();
        if (!normalized.StartsWith(RelativeFolderPrefix, StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        var uploadsDirectory = Path.GetFullPath(GetUploadsDirectory())
            .TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar) + Path.DirectorySeparatorChar;

        var relativeWithinRoot = normalized.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
        var fullPath = Path.GetFullPath(Path.Combine(GetWebRootPath(), relativeWithinRoot));

        // Guard against path traversal outside wwwroot/uploads/assets.
        if (!fullPath.StartsWith(uploadsDirectory, StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
        }
    }

    #endregion

    #region Private Methods

    private string GetWebRootPath()
    {
        return string.IsNullOrWhiteSpace(_environment.WebRootPath)
            ? Path.Combine(_environment.ContentRootPath, WebRootFolderName)
            : _environment.WebRootPath;
    }

    private string GetUploadsDirectory()
    {
        return Path.Combine(GetWebRootPath(), "uploads", "assets");
    }

    #endregion
}

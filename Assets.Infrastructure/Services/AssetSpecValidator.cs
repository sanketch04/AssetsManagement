using System.Text.Json;
using Assets.Common.Constants;
using Assets.Common.Exceptions;
using Assets.Domain.Dtos.Categories;

namespace Assets.Infrastructure.Services;

/// <summary>
/// Validates and parses asset specification JSON payloads against a category's field template.
/// </summary>
internal static class AssetSpecValidator
{
    #region Fields

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };

    #endregion

    #region Public Methods

    /// <summary>
    /// Validates <paramref name="specsJson"/> against <paramref name="fieldTemplateJson"/> and returns normalized JSON.
    /// </summary>
    public static string ValidateAndNormalize(string specsJson, string fieldTemplateJson)
    {
        var templateFields = ParseTemplate(fieldTemplateJson);
        var specsMap = ParseSpecsObject(specsJson);

        var fieldLookup = templateFields.ToDictionary(f => f.Key, f => f, StringComparer.OrdinalIgnoreCase);

        foreach (var key in specsMap.Keys)
        {
            if (!fieldLookup.ContainsKey(key))
            {
                throw new BusinessRuleException(string.Format(AppMessages.AssetSpecUnknownField, key));
            }
        }

        var normalized = new Dictionary<string, object?>(StringComparer.OrdinalIgnoreCase);
        foreach (var field in templateFields)
        {
            var hasValue = TryGetCaseInsensitive(specsMap, field.Key, out var element);

            if (!hasValue || IsNullOrEmptyElement(element))
            {
                if (field.Required)
                {
                    throw new BusinessRuleException(string.Format(AppMessages.AssetSpecRequiredFieldMissing, field.Key));
                }

                continue;
            }

            ValidateFieldValue(field, element);
            normalized[field.Key] = ExtractTypedValue(element);
        }

        return JsonSerializer.Serialize(normalized, JsonOptions);
    }

    /// <summary>
    /// Parses a stored specs JSON object into a read-only dictionary for detail DTO responses.
    /// </summary>
    public static IReadOnlyDictionary<string, object?> ParseToDictionary(string specsJson)
    {
        if (string.IsNullOrWhiteSpace(specsJson))
        {
            return new Dictionary<string, object?>();
        }

        try
        {
            var raw = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(specsJson, JsonOptions);
            if (raw is null)
            {
                return new Dictionary<string, object?>();
            }

            return raw.ToDictionary(kvp => kvp.Key, kvp => ExtractTypedValue(kvp.Value));
        }
        catch (JsonException)
        {
            return new Dictionary<string, object?>();
        }
    }

    #endregion

    #region Private Methods

    private static List<CategoryFieldDefinitionDto> ParseTemplate(string fieldTemplateJson)
    {
        if (string.IsNullOrWhiteSpace(fieldTemplateJson))
        {
            return [];
        }

        return JsonSerializer.Deserialize<List<CategoryFieldDefinitionDto>>(fieldTemplateJson, JsonOptions) ?? [];
    }

    private static Dictionary<string, JsonElement> ParseSpecsObject(string specsJson)
    {
        var payload = string.IsNullOrWhiteSpace(specsJson) ? JsonDefaults.EmptyObject : specsJson;

        try
        {
            using var document = JsonDocument.Parse(payload);
            if (document.RootElement.ValueKind != JsonValueKind.Object)
            {
                throw new BusinessRuleException(AppMessages.AssetSpecsInvalidJson);
            }

            return JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(payload, JsonOptions)
                ?? new Dictionary<string, JsonElement>();
        }
        catch (JsonException)
        {
            throw new BusinessRuleException(AppMessages.AssetSpecsInvalidJson);
        }
    }

    private static bool TryGetCaseInsensitive(
        Dictionary<string, JsonElement> map,
        string key,
        out JsonElement element)
    {
        foreach (var kvp in map)
        {
            if (string.Equals(kvp.Key, key, StringComparison.OrdinalIgnoreCase))
            {
                element = kvp.Value;
                return true;
            }
        }

        element = default;
        return false;
    }

    private static bool IsNullOrEmptyElement(JsonElement element)
    {
        return element.ValueKind switch
        {
            JsonValueKind.Null or JsonValueKind.Undefined => true,
            JsonValueKind.String => string.IsNullOrWhiteSpace(element.GetString()),
            _ => false
        };
    }

    private static void ValidateFieldValue(CategoryFieldDefinitionDto field, JsonElement element)
    {
        var type = field.Type.Trim().ToLowerInvariant();
        var isValid = type switch
        {
            CategoryFieldTypes.Text => element.ValueKind == JsonValueKind.String,
            CategoryFieldTypes.Number => element.ValueKind == JsonValueKind.Number ||
                (element.ValueKind == JsonValueKind.String && decimal.TryParse(element.GetString(), out _)),
            CategoryFieldTypes.Boolean => element.ValueKind is JsonValueKind.True or JsonValueKind.False,
            CategoryFieldTypes.Date => element.ValueKind == JsonValueKind.String && DateTime.TryParse(element.GetString(), out _),
            CategoryFieldTypes.Select => element.ValueKind == JsonValueKind.String &&
                field.Options is not null &&
                field.Options.Any(opt => string.Equals(opt, element.GetString(), StringComparison.OrdinalIgnoreCase)),
            _ => false
        };

        if (!isValid)
        {
            throw new BusinessRuleException(string.Format(AppMessages.AssetSpecInvalidValue, field.Key, field.Type));
        }
    }

    private static object? ExtractTypedValue(JsonElement element)
    {
        return element.ValueKind switch
        {
            JsonValueKind.String => element.GetString(),
            JsonValueKind.Number => element.TryGetInt64(out var l) ? l : element.GetDecimal(),
            JsonValueKind.True => true,
            JsonValueKind.False => false,
            JsonValueKind.Null or JsonValueKind.Undefined => null,
            _ => element.GetRawText()
        };
    }

    #endregion
}

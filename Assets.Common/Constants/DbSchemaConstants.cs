namespace Assets.Common.Constants;

/// <summary>
/// Database table names, column lengths, decimal precisions, and SQL filter predicates.
/// </summary>
public static class DbSchemaConstants
{
    #region Fields

    // Table Names
    public const string UsersTable = "Users";
    public const string EmployeesTable = "Employees";
    public const string CategoriesTable = "Categories";
    public const string AssetsTable = "Assets";
    public const string AssetAssignmentsTable = "AssetAssignments";
    public const string AssetHistoriesTable = "AssetHistories";

    // Max Lengths
    public const int NameMaxLength = 150;
    public const int EmailMaxLength = 200;
    public const int PasswordHashMaxLength = 500;
    public const int PhoneMaxLength = 30;
    public const int CodeMaxLength = 50;
    public const int CategoryCodeMaxLength = 20;
    public const int DescriptionMaxLength = 500;
    public const int AssetTagMaxLength = 50;
    public const int SerialNumberMaxLength = 100;
    public const int BrandModelMaxLength = 100;
    public const int LocationMaxLength = 150;
    public const int NotesMaxLength = 1000;
    public const int EnumMaxLength = 32;
    public const int HistoryDescriptionMaxLength = 500;

    // Decimal Precision
    public const int CostPrecision = 18;
    public const int CostScale = 2;

    // SQL Filtered Index Expressions
    public const string NotDeletedFilter = "[IsDeleted] = 0";
    public const string ActiveSerialNumberFilter = "[SerialNumber] IS NOT NULL AND [IsDeleted] = 0";
    public const string ActiveAssignmentPerAssetFilter = "[ReturnedOn] IS NULL AND [IsDeleted] = 0";

    #endregion
}

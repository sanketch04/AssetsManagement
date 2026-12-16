namespace Assets.Common.Constants;

public static class AppMessages
{
    #region Fields

    // Auth & Users
    public const string InvalidCredentials = "Invalid email or password.";
    public const string LoginSuccess = "Login successful.";
    public const string UserNotFound = "User was not found.";
    public const string UserEmailExists = "A user with this email already exists.";
    public const string OnlySuperAdminCanManageUsers = "Only SuperAdmin users can manage system user accounts.";
    public const string CannotCreateSuperAdmin = "SuperAdmin accounts cannot be created through the API.";
    public const string CannotDeactivateLastSuperAdmin = "The last active SuperAdmin account cannot be deactivated or demoted.";
    public const string UserCreated = "User created successfully.";
    public const string UserUpdated = "User updated successfully.";
    public const string UserDeactivated = "User deactivated successfully.";
    public const string PasswordResetSuccess = "User password reset successfully.";

    // Categories
    public const string CategoryNotFound = "Category was not found.";
    public const string CategoryNameExists = "A category with this name already exists.";
    public const string CategoryCodeExists = "A category with this code already exists.";
    public const string CategoryInactive = "Selected category is inactive.";
    public const string InvalidFieldTemplateJson = "Category field template must be a valid JSON array of field definitions.";
    public const string DuplicateFieldKeyInTemplate = "Category field template contains duplicate field keys.";
    public const string InvalidFieldTypeInTemplate = "Category field template contains an unsupported field type.";
    public const string CategoryCreated = "Category created successfully.";
    public const string CategoryUpdated = "Category updated successfully.";
    public const string CategoryDeactivated = "Category deactivated successfully.";

    // Employees
    public const string EmployeeNotFound = "Employee was not found.";
    public const string EmployeeEmailExists = "An employee with this email already exists.";
    public const string EmployeeCodeRetryExhausted = "Could not generate a unique employee code due to concurrent requests. Please retry.";
    public const string EmployeeInactive = "Selected employee is inactive and cannot receive assets.";
    public const string CannotDeactivateEmployeeWithActiveAssets = "Cannot deactivate an employee who currently holds active assets.";
    public const string EmployeeCreated = "Employee created successfully.";
    public const string EmployeeUpdated = "Employee updated successfully.";
    public const string EmployeeDeactivated = "Employee deactivated successfully.";

    // Clients
    public const string ClientNotFound = "Client was not found.";
    public const string ClientNameExists = "A client with this name already exists.";
    public const string ClientCodeRetryExhausted = "Could not generate a unique client code due to concurrent requests. Please retry.";
    public const string ClientInactive = "Selected client is inactive and cannot receive assets.";
    public const string CannotDeactivateClientWithActiveAssets = "Cannot deactivate a client while any of its assets are currently assigned to an employee.";
    public const string ClientCreated = "Client created successfully.";
    public const string ClientUpdated = "Client updated successfully.";
    public const string ClientDeactivated = "Client deactivated successfully.";

    // Assets & Images
    public const string AssetNotFound = "Asset was not found.";
    public const string AssetSerialRequired = "Serial number is required for this asset category.";
    public const string AssetSerialExists = "An active asset with this serial number already exists.";
    public const string AssetRetiredCannotEdit = "Retired assets cannot be edited.";
    public const string AssetCategoryLockedWithHistory = "Category cannot be changed once the asset has assignment history.";
    public const string AssetOwnerLocked = "Asset owner cannot be changed after creation.";
    public const string AssetCostMustBePositive = "Cost must be greater than 0 for company assets.";
    public const string AssetAssignedCannotRetire = "An asset that is currently assigned cannot be retired.";
    public const string AssetAssignedCannotDelete = "An asset that is currently assigned cannot be deleted.";
    public const string AssetCannotSendToRepair = "Only available assets can be sent to repair.";
    public const string AssetCannotMarkRepaired = "Only assets currently under repair can be marked as repaired.";
    public const string AssetRepairedConditionInvalid = "Repaired asset condition must be New, Good, or Refurbished.";
    public const string AssetSpecsInvalidJson = "Asset specs must be a valid JSON object.";
    public const string AssetSpecRequiredFieldMissing = "Required specification field '{0}' is missing.";
    public const string AssetSpecUnknownField = "Unknown specification field '{0}' is not defined in the category template.";
    public const string AssetSpecInvalidValue = "Specification field '{0}' has an invalid value for type '{1}'.";
    public const string AssetConcurrencyConflict = "The asset was modified by another user. Please refresh and try again.";
    public const string AssetCreated = "Asset created successfully.";
    public const string AssetUpdated = "Asset updated successfully.";
    public const string AssetDeleted = "Asset deleted successfully.";
    public const string AssetRetired = "Asset retired successfully.";
    public const string AssetSentToRepair = "Asset sent to repair successfully.";
    public const string AssetMarkedRepaired = "Asset marked as repaired successfully.";
    public const string ImageFileRequired = "Please select a non-empty image file.";
    public const string ImageFileTooLarge = "Image size cannot exceed 2 MB.";
    public const string ImageInvalidExtension = "Only .jpg, .jpeg, .png, and .webp image files are allowed.";
    public const string AssetImageUploaded = "Asset image uploaded successfully.";
    public const string AssetImageRemoved = "Asset image removed successfully.";

    // Assignments
    public const string AssignmentNotFound = "Assignment record was not found.";
    public const string AssetNotAvailableForAssign = "Only available assets can be assigned.";
    public const string AssetAlreadyHasActiveAssignment = "Asset already has an active assignment.";
    public const string AssignedOnCannotBeFuture = "Assignment date cannot be in the future.";
    public const string AssignmentAlreadyReturned = "This assignment has already been returned.";
    public const string ReturnedOnBeforeAssignedOn = "Return date cannot be earlier than the assignment date.";
    public const string ReturnedOnCannotBeFuture = "Return date cannot be in the future.";
    public const string DamageNotesRequired = "Damage notes are required when damage is reported.";
    public const string DamagedConditionCannotBeGood = "Condition at return cannot be New, Good, or Refurbished when damage is reported.";
    public const string AssetAssigned = "Asset assigned successfully.";
    public const string AssetReturned = "Asset collected successfully.";

    // Validation & Errors
    public const string ValidationFailed = "One or more validation errors occurred.";
    public const string UnexpectedError = "An unexpected error occurred while processing your request.";
    public const string ForbiddenError = "You do not have permission to perform this action.";
    public const string UnauthorizedError = "Authentication is required to access this resource.";
    public const string ConcurrencyRetryExhausted = "Could not generate a unique asset tag due to concurrent requests. Please retry.";
    public const string HistoryEntriesAreImmutable = "Asset history records are append-only and cannot be modified or deleted.";
    public const string JwtSecretKeyMissing = "JWT SecretKey is missing from configuration.";
    public const string ConnectionStringMissing = "Database connection string '{0}' is missing from configuration.";
    public const string JsonContentType = "application/json";

    // History Templates
    public const string HistoryAssetCreated = "Asset '{0}' ({1}) created by {2}.";
    public const string HistoryClientAssetCreated = "Client asset '{0}' ({1}) of {2} created by {3}.";
    public const string HistoryAssetUpdated = "Asset '{0}' ({1}) details updated by {2}.";
    public const string HistoryClientAssetUpdated = "Client asset '{0}' ({1}) of {2} details updated by {3}.";
    public const string HistoryImageUpdated = "Image updated for {0} ({1}) by {2}.";
    public const string HistoryImageRemoved = "Image removed for {0} ({1}) by {2}.";
    public const string HistoryAssetAssigned = "Assigned to {0} ({1}) by {2}.";
    public const string HistoryAssetCollected = "Collected from {0} ({1}) by {2}, condition: {3}.";
    public const string HistoryDamageReported = "Damage reported during return by {0}: {1}";
    public const string HistorySentToRepair = "Sent to repair by {0}. Reason: {1}";
    public const string HistoryMarkedRepaired = "Marked as repaired by {0}, condition: {1}. Notes: {2}";
    public const string HistoryAssetRetired = "Retired by {0}. Reason: {1}";
    public const string HistoryNoRemarks = "None";

    #endregion
}

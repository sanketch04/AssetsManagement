namespace Assets.Domain.Entities;

/// <summary>
/// Base entity providing primary key, audit timestamps, actor tracking, and soft-delete flag.
/// </summary>
public abstract class BaseEntity
{
    #region Properties

    public int Id { get; set; }

    public DateTime CreatedOn { get; set; }

    public int? CreatedByUserId { get; set; }

    public DateTime? ModifiedOn { get; set; }

    public int? ModifiedByUserId { get; set; }

    public bool IsDeleted { get; set; }

    #endregion
}

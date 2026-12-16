namespace Assets.Domain.Dtos.Dashboard;

public sealed class ClientAssetSummaryDto
{
    #region Properties

    public int ClientId { get; set; }

    public string ClientName { get; set; } = string.Empty;

    public string ClientCode { get; set; } = string.Empty;

    public int Total { get; set; }

    public int InUse { get; set; }

    public int Available { get; set; }

    public int UnderRepair { get; set; }

    public int Retired { get; set; }

    #endregion
}

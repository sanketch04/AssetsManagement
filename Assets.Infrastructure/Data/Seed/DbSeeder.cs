using System.Text.Json;
using Assets.Common.Constants;
using Assets.Common.Helpers;
using Assets.Domain.Entities;
using Assets.Domain.Enums;
using Assets.Infrastructure.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Assets.Infrastructure.Data.Seed;

public sealed class DbSeeder
{
    #region Fields

    private readonly AssetsDbContext _dbContext;
    private readonly IClock _clock;
    private readonly SeedOptions _seedOptions;
    private readonly ILogger<DbSeeder> _logger;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    #endregion

    #region Constructor

    public DbSeeder(AssetsDbContext dbContext,IClock clock, IOptions<SeedOptions> seedOptions,
        ILogger<DbSeeder> logger)
    {
        _dbContext = dbContext;
        _clock = clock;
        _seedOptions = seedOptions.Value;
        _logger = logger;
    }

    #endregion

    #region Public Methods

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        var now = _clock.UtcNow;

        if (!await _dbContext.Users.IgnoreQueryFilters().AnyAsync(cancellationToken))
        {
            var (superAdmin, sampleAdmin) = await SeedUsersAsync(now, cancellationToken);
            var categories = await SeedCategoriesAsync(superAdmin.Id, now, cancellationToken);
            var employees = await SeedEmployeesAsync(superAdmin.Id, now, cancellationToken);
            await SeedAssetsWorkflowAsync(categories, employees, superAdmin, sampleAdmin, now, cancellationToken);
            _logger.LogInformation("Core seed data created successfully.");
        }

        if (!await _dbContext.Clients.IgnoreQueryFilters().AnyAsync(cancellationToken))
        {
            await SeedClientWorkflowAsync(now, cancellationToken);
            _logger.LogInformation("Client assets seed data created successfully.");
        }
    }

    #endregion

    #region Private Methods

    private async Task<(User SuperAdmin, User SampleAdmin)> SeedUsersAsync(DateTime now, CancellationToken cancellationToken)
    {
        var superAdminEmail = string.IsNullOrWhiteSpace(_seedOptions.SuperAdminEmail)
            ? "superadmin@company.local"
            : _seedOptions.SuperAdminEmail.Trim().ToLowerInvariant();
        var superAdminName = string.IsNullOrWhiteSpace(_seedOptions.SuperAdminFullName)
            ? "System SuperAdmin"
            : _seedOptions.SuperAdminFullName.Trim();
        var superAdminPassword = string.IsNullOrWhiteSpace(_seedOptions.SuperAdminPassword)
            ? "SuperAdmin@123!"
            : _seedOptions.SuperAdminPassword;

        var adminEmail = string.IsNullOrWhiteSpace(_seedOptions.AdminEmail)
            ? "sneha.admin@company.local"
            : _seedOptions.AdminEmail.Trim().ToLowerInvariant();
        var adminName = string.IsNullOrWhiteSpace(_seedOptions.AdminFullName)
            ? "Sneha Kulkarni"
            : _seedOptions.AdminFullName.Trim();
        var adminPassword = string.IsNullOrWhiteSpace(_seedOptions.AdminPassword)
            ? "Admin@123!"
            : _seedOptions.AdminPassword;

        var superAdmin = new User
        {
            FullName = superAdminName,
            Email = superAdminEmail,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(superAdminPassword),
            Role = UserRole.SuperAdmin,
            IsActive = true,
            CreatedOn = now.AddDays(-90)
        };

        var sampleAdmin = new User
        {
            FullName = adminName,
            Email = adminEmail,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword),
            Role = UserRole.Admin,
            IsActive = true,
            CreatedOn = now.AddDays(-85)
        };

        await _dbContext.Users.AddRangeAsync([superAdmin, sampleAdmin], cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return (superAdmin, sampleAdmin);
    }

    private async Task<Dictionary<string, Category>> SeedCategoriesAsync(
        int createdByUserId,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var list = new List<Category>
        {
            BuildCategory("Laptop", "LAP", "Portable company laptops", true,
                [Field("ram", "RAM", "text", true), Field("processor", "Processor", "text", true), Field("storage", "Storage", "text", true), Field("os", "Operating System", "text", true)],
                createdByUserId, now),
            BuildCategory("Desktop", "DES", "Workstation desktop towers", true,
                [Field("processor", "Processor", "text", true), Field("ram", "RAM", "text", true), Field("storage", "Storage", "text", true), Field("os", "Operating System", "text", true)],
                createdByUserId, now),
            BuildCategory("Monitor", "MON", "External office displays", true,
                [Field("screenSize", "Screen Size", "text", true), Field("resolution", "Resolution", "text", true), Field("panelType", "Panel Type", "select", false, ["IPS", "VA", "OLED", "TN"])],
                createdByUserId, now),
            BuildCategory("Keyboard", "KBD", "Wired and wireless keyboards", false,
                [Field("layout", "Layout", "text", true), Field("wireless", "Wireless", "boolean", true)],
                createdByUserId, now),
            BuildCategory("Mouse", "MSE", "Ergonomic and standard mice", false,
                [Field("dpi", "DPI", "number", false), Field("wireless", "Wireless", "boolean", true)],
                createdByUserId, now),
            BuildCategory("Mobile Phone", "MOB", "Corporate smartphones", true,
                [Field("os", "Operating System", "select", true, ["iOS", "Android"]), Field("storage", "Storage", "text", true)],
                createdByUserId, now),
            BuildCategory("Docking Station", "DOC", "USB-C and Thunderbolt docks", true,
                [Field("ports", "Ports", "text", true), Field("powerDeliveryWatts", "Power Delivery (W)", "number", true)],
                createdByUserId, now),
            BuildCategory("Headset", "HST", "Conference and call headsets", false,
                [Field("noiseCancelling", "Noise Cancelling", "boolean", true), Field("wireless", "Wireless", "boolean", true)],
                createdByUserId, now),
            BuildCategory("Printer", "PRT", "Departmental printers and scanners", true,
                [Field("printerType", "Printer Type", "select", true, ["Laser", "Inkjet", "Thermal"]), Field("duplex", "Duplex", "boolean", true)],
                createdByUserId, now),
            BuildCategory("Network Switch", "NSW", "Managed and unmanaged rack switches", true,
                [Field("portCount", "Port Count", "number", true), Field("managed", "Managed", "boolean", true)],
                createdByUserId, now),
            BuildCategory("Server", "SRV", "On-premise rack and tower servers", true,
                [Field("cpu", "CPU", "text", true), Field("ram", "RAM", "text", true), Field("storage", "Storage", "text", true), Field("rackUnits", "Rack Units", "number", false)],
                createdByUserId, now),
            BuildCategory("Chair", "CHR", "Ergonomic office seating", false,
                [Field("material", "Material", "text", true), Field("ergonomic", "Ergonomic", "boolean", true)],
                createdByUserId, now),
            BuildCategory("Desk", "DSK", "Office and standing desks", false,
                [Field("dimensions", "Dimensions", "text", true), Field("standingAdjustable", "Height Adjustable", "boolean", true)],
                createdByUserId, now),
            BuildCategory("Cabinet", "CAB", "Storage and filing cabinets", false,
                [Field("material", "Material", "text", true), Field("lockable", "Lockable", "boolean", true)],
                createdByUserId, now)
        };

        await _dbContext.Categories.AddRangeAsync(list, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return list.ToDictionary(c => c.Code, c => c);
    }

    private async Task<List<Employee>> SeedEmployeesAsync(
        int createdByUserId,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var records = new (string Code, string Name, string Email, string Phone, string Dept, string Title)[]
        {
            ("EMP-1", "Rahul Patil", "rahul.patil@company.local", "+91-9820100001", "Engineering", "Senior Software Engineer"),
            ("EMP-2", "Ananya Sharma", "ananya.sharma@company.local", "+91-9820100002", "Engineering", "Tech Lead"),
            ("EMP-3", "Vikram Desai", "vikram.desai@company.local", "+91-9820100003", "Engineering", "Backend Engineer"),
            ("EMP-4", "Priya Nair", "priya.nair@company.local", "+91-9820100004", "Engineering", "QA Engineer"),
            ("EMP-5", "Rohan Mehta", "rohan.mehta@company.local", "+91-9820100005", "Engineering", "DevOps Engineer"),
            ("EMP-6", "Neha Joshi", "neha.joshi@company.local", "+91-9820100006", "Engineering", "Frontend Engineer"),
            ("EMP-7", "Siddharth Rao", "siddharth.rao@company.local", "+91-9820100007", "IT", "Systems Administrator"),
            ("EMP-8", "Kavita Iyer", "kavita.iyer@company.local", "+91-9820100008", "IT", "Network Engineer"),
            ("EMP-9", "Arjun Verma", "arjun.verma@company.local", "+91-9820100009", "IT", "IT Support Specialist"),
            ("EMP-10", "Meera Kapoor", "meera.kapoor@company.local", "+91-9820100010", "HR", "HR Manager"),
            ("EMP-11", "Pooja Bansal", "pooja.bansal@company.local", "+91-9820100011", "HR", "Talent Acquisition Specialist"),
            ("EMP-12", "Amitabh Kulkarni", "amitabh.kulkarni@company.local", "+91-9820100012", "Finance", "Finance Controller"),
            ("EMP-13", "Divya Menon", "divya.menon@company.local", "+91-9820100013", "Finance", "Senior Accountant"),
            ("EMP-14", "Karan Malhotra", "karan.malhotra@company.local", "+91-9820100014", "Finance", "Payroll Analyst"),
            ("EMP-15", "Sonia Gupta", "sonia.gupta@company.local", "+91-9820100015", "Sales", "Enterprise Account Executive"),
            ("EMP-16", "Nikhil Jain", "nikhil.jain@company.local", "+91-9820100016", "Sales", "Sales Manager"),
            ("EMP-17", "Tanya Bhatia", "tanya.bhatia@company.local", "+91-9820100017", "Sales", "Business Development Lead"),
            ("EMP-18", "Deepak Chawla", "deepak.chawla@company.local", "+91-9820100018", "Support", "Customer Support Lead"),
            ("EMP-19", "Ritu Saxena", "ritu.saxena@company.local", "+91-9820100019", "Support", "Technical Support Engineer"),
            ("EMP-20", "Manish Tiwari", "manish.tiwari@company.local", "+91-9820100020", "Support", "Support Specialist")
        };

        var employees = records.Select(r => new Employee
        {
            EmployeeCode = r.Code,
            FullName = r.Name,
            Email = r.Email,
            Phone = r.Phone,
            Department = r.Dept,
            Designation = r.Title,
            IsActive = true,
            CreatedOn = now.AddDays(-80),
            CreatedByUserId = createdByUserId
        }).ToList();

        await _dbContext.Employees.AddRangeAsync(employees, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return employees;
    }

    private async Task SeedAssetsWorkflowAsync(
        Dictionary<string, Category> categories,
        List<Employee> employees,
        User superAdmin,
        User sampleAdmin,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var assets = BuildSampleAssets(categories, superAdmin.Id, now);
        await _dbContext.Assets.AddRangeAsync(assets, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var createdHistory = assets.Select(a => new AssetHistory
        {
            AssetId = a.Id,
            EventType = AssetHistoryEventType.Created,
            Description = string.Format(AppMessages.HistoryAssetCreated, a.Name, a.AssetTag, superAdmin.FullName),
            PerformedByUserId = superAdmin.Id,
            EventOn = a.CreatedOn
        }).ToList();

        await _dbContext.AssetHistories.AddRangeAsync(createdHistory, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        await SeedAssignmentsAndWorkflowHistoryAsync(assets, employees, superAdmin, sampleAdmin, now, cancellationToken);
    }

    private static List<Asset> BuildSampleAssets(
        Dictionary<string, Category> categories,
        int createdByUserId,
        DateTime now)
    {
        var counters = new Dictionary<string, int>();

        Asset NewAsset(
            string catCode,
            string? serial,
            string name,
            string brand,
            string model,
            decimal cost,
            int purchasedDaysAgo,
            int? warrantyDaysFromNow,
            string location,
            AssetCondition condition,
            object specs)
        {
            counters.TryGetValue(catCode, out var seq);
            seq++;
            counters[catCode] = seq;

            return new Asset
            {
                AssetTag = $"AST-{catCode}-{seq:D5}",
                SerialNumber = serial,
                Name = name,
                Brand = brand,
                Model = model,
                CategoryId = categories[catCode].Id,
                PurchaseDate = now.Date.AddDays(-purchasedDaysAgo),
                Cost = cost,
                WarrantyExpiryDate = warrantyDaysFromNow.HasValue ? now.Date.AddDays(warrantyDaysFromNow.Value) : null,
                Location = location,
                Status = AssetStatus.Available,
                CurrentCondition = condition,
                SpecsJson = JsonSerializer.Serialize(specs, JsonOptions),
                CreatedOn = now.AddDays(-purchasedDaysAgo),
                CreatedByUserId = createdByUserId
            };
        }

        return
        [
            NewAsset("LAP", "SN-DL-XPS15-001", "Dell XPS 15 Workstation", "Dell", "XPS 15 9530", 1850m, 300, 14, "HQ Floor 3", AssetCondition.Good, new { ram = "32GB DDR5", processor = "Intel Core i7-13700H", storage = "1TB NVMe", os = "Windows 11 Pro" }),
            NewAsset("LAP", "SN-AP-MBP14-002", "MacBook Pro 14 M3", "Apple", "MacBook Pro 14", 2199m, 250, 22, "HQ Floor 3", AssetCondition.Good, new { ram = "18GB Unified", processor = "Apple M3 Pro", storage = "512GB SSD", os = "macOS Sequoia" }),
            NewAsset("LAP", "SN-LN-TPX1-003", "ThinkPad X1 Carbon Gen 11", "Lenovo", "ThinkPad X1 Carbon", 1650m, 400, -15, "HQ Floor 2", AssetCondition.Good, new { ram = "16GB LPDDR5", processor = "Intel Core i7-1365U", storage = "512GB NVMe", os = "Windows 11 Pro" }),
            NewAsset("LAP", "SN-HP-EL840-004", "HP EliteBook 840 G10", "HP", "EliteBook 840 G10", 1420m, 120, 240, "HQ Floor 2", AssetCondition.New, new { ram = "16GB DDR5", processor = "Intel Core i5-1345U", storage = "512GB NVMe", os = "Windows 11 Pro" }),
            NewAsset("LAP", "SN-DL-LAT54-005", "Dell Latitude 5440", "Dell", "Latitude 5440", 1290m, 210, 150, "IT Store", AssetCondition.MinorDamage, new { ram = "16GB DDR4", processor = "Intel Core i5-1335U", storage = "512GB SSD", os = "Windows 11 Pro" }),
            NewAsset("LAP", "SN-LN-T14-006", "Lenovo ThinkPad T14 Gen 2", "Lenovo", "ThinkPad T14", 1150m, 900, -180, "Archive Store", AssetCondition.NotWorking, new { ram = "16GB DDR4", processor = "AMD Ryzen 5 Pro", storage = "256GB SSD", os = "Ubuntu 22.04" }),
            NewAsset("DES", "SN-DL-OPT70-001", "Dell OptiPlex 7010 Tower", "Dell", "OptiPlex 7010", 980m, 180, 185, "HQ Floor 1", AssetCondition.Good, new { processor = "Intel Core i7-13700", ram = "32GB DDR4", storage = "1TB NVMe", os = "Windows 11 Pro" }),
            NewAsset("DES", "SN-HP-Z2G9-002", "HP Z2 G9 Workstation", "HP", "Z2 Tower G9", 1740m, 95, 270, "IT Lab", AssetCondition.New, new { processor = "Intel Core i9-13900", ram = "64GB DDR5", storage = "2TB NVMe", os = "Ubuntu 24.04" }),
            NewAsset("MON", "SN-DL-U2723-001", "Dell UltraSharp 27 4K", "Dell", "U2723QE", 580m, 200, 165, "HQ Floor 3", AssetCondition.Good, new { screenSize = "27 inch", resolution = "3840x2160", panelType = "IPS" }),
            NewAsset("MON", "SN-LG-27GP-002", "LG UltraFine 27 QHD", "LG", "27QN880-B", 410m, 160, 25, "HQ Floor 2", AssetCondition.Good, new { screenSize = "27 inch", resolution = "2560x1440", panelType = "IPS" }),
            NewAsset("MON", "SN-SM-S34-003", "Samsung 34 Curved Ultrawide", "Samsung", "ViewFinity S65UA", 620m, 140, 225, "HQ Floor 3", AssetCondition.Good, new { screenSize = "34 inch", resolution = "3440x1440", panelType = "VA" }),
            NewAsset("MON", "SN-DL-P2422-004", "Dell P2422H Monitor", "Dell", "P2422H", 240m, 390, -25, "IT Store", AssetCondition.Damaged, new { screenSize = "24 inch", resolution = "1920x1080", panelType = "IPS" }),
            NewAsset("KBD", null, "Logitech MX Keys S", "Logitech", "MX Keys S", 110m, 100, 265, "HQ Floor 3", AssetCondition.Good, new { layout = "Full-Size ANSI", wireless = true }),
            NewAsset("KBD", null, "Keychron K2 Mechanical", "Keychron", "K2 V2", 95m, 80, 285, "IT Store", AssetCondition.New, new { layout = "75% Compact", wireless = true }),
            NewAsset("MSE", null, "Logitech MX Master 3S", "Logitech", "MX Master 3S", 99m, 100, 265, "HQ Floor 3", AssetCondition.Good, new { dpi = 8000, wireless = true }),
            NewAsset("MSE", null, "Dell Pro Wireless Mouse", "Dell", "MS5120W", 45m, 60, 305, "IT Store", AssetCondition.New, new { dpi = 1600, wireless = true }),
            NewAsset("MOB", "IMEI-AP-IP15-001", "iPhone 15 Pro Corporate", "Apple", "iPhone 15 Pro", 1099m, 150, 215, "Sales Desk", AssetCondition.Good, new { os = "iOS", storage = "256GB" }),
            NewAsset("MOB", "IMEI-SM-S24-002", "Samsung Galaxy S24", "Samsung", "Galaxy S24", 850m, 90, 275, "IT Store", AssetCondition.New, new { os = "Android", storage = "256GB" }),
            NewAsset("DOC", "SN-DL-WD22-001", "Dell Thunderbolt Dock WD22TB4", "Dell", "WD22TB4", 290m, 175, 190, "HQ Floor 3", AssetCondition.Good, new { ports = "2x TB4, 3x USB-A, HDMI, DP, RJ45", powerDeliveryWatts = 130 }),
            NewAsset("DOC", "SN-CAL-TS4-002", "CalDigit TS4 Thunderbolt Dock", "CalDigit", "TS4", 380m, 110, 255, "IT Store", AssetCondition.New, new { ports = "3x TB4, 5x USB-A, 2.5GbE, SD", powerDeliveryWatts = 98 }),
            NewAsset("HST", null, "Jabra Evolve2 65 Headset", "Jabra", "Evolve2 65", 220m, 130, 10, "Support Bay", AssetCondition.Good, new { noiseCancelling = true, wireless = true }),
            NewAsset("PRT", "SN-HP-LJ400-001", "HP LaserJet Pro MFP 4101fdw", "HP", "4101fdw", 460m, 260, 105, "HQ Floor 2 Print Bay", AssetCondition.Good, new { printerType = "Laser", duplex = true }),
            NewAsset("NSW", "SN-CS-C9200-001", "Cisco Catalyst 9200L Switch", "Cisco", "C9200L-24P-4G", 2400m, 340, 25, "Server Room Rack A", AssetCondition.Good, new { portCount = 24, managed = true }),
            NewAsset("SRV", "SN-DL-R750-001", "Dell PowerEdge R750 Rack Server", "Dell", "PowerEdge R750", 6500m, 350, 380, "Server Room Rack B", AssetCondition.Good, new { cpu = "2x Intel Xeon Silver 4314", ram = "128GB ECC", storage = "4TB NVMe RAID", rackUnits = 2 }),
            NewAsset("SRV", "SN-HP-DL380-002", "HPE ProLiant DL380 Gen10", "HPE", "ProLiant DL380", 5400m, 410, 18, "Server Room Rack B", AssetCondition.MinorDamage, new { cpu = "2x Xeon Gold 5218", ram = "96GB ECC", storage = "6TB SAS", rackUnits = 2 }),
            NewAsset("CHR", null, "Herman Miller Aeron Chair", "Herman Miller", "Aeron Size B", 1250m, 320, null, "HQ Floor 3", AssetCondition.Good, new { material = "Pellicle Mesh", ergonomic = true }),
            NewAsset("CHR", null, "Steelcase Leap V2 Chair", "Steelcase", "Leap V2", 950m, 280, null, "HQ Floor 2", AssetCondition.Good, new { material = "Fabric & Polymer", ergonomic = true }),
            NewAsset("DSK", null, "FlexiSpot E7 Standing Desk", "FlexiSpot", "E7 Pro", 640m, 240, null, "HQ Floor 3", AssetCondition.Good, new { dimensions = "160x80 cm", standingAdjustable = true }),
            NewAsset("DSK", null, "IKEA Trotten Office Desk", "IKEA", "Trotten 160x80", 290m, 180, null, "HQ Floor 1", AssetCondition.New, new { dimensions = "160x80 cm", standingAdjustable = false }),
            NewAsset("CAB", null, "Godrej 4-Drawer Steel Cabinet", "Godrej", "Storwel 4D", 310m, 300, null, "Finance Bay", AssetCondition.Good, new { material = "Powder-Coated Steel", lockable = true })
        ];
    }

    private async Task SeedAssignmentsAndWorkflowHistoryAsync(
        List<Asset> assets,
        List<Employee> employees,
        User superAdmin,
        User sampleAdmin,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var assignments = new List<AssetAssignment>();

        var pastGood = CreateReturnedAssignment(assets[3].Id, employees[3].Id, sampleAdmin.Id, sampleAdmin.Id,
            now.AddDays(-90), now.AddDays(-30), AssetCondition.New, AssetCondition.Good, false, null,
            "Onboarding laptop issue", "Project rotation complete");
        assignments.Add(pastGood);

        var damagedLaptop = CreateReturnedAssignment(assets[4].Id, employees[5].Id, sampleAdmin.Id, sampleAdmin.Id,
            now.AddDays(-120), now.AddDays(-7), AssetCondition.Good, AssetCondition.MinorDamage, true,
            "Keyboard hinge loose and trackpad intermittent", "Standard engineering issue", "Sent to hardware bench for evaluation");
        assets[4].Status = AssetStatus.UnderRepair;
        assets[4].CurrentCondition = AssetCondition.MinorDamage;
        assignments.Add(damagedLaptop);

        var damagedMonitor = CreateReturnedAssignment(assets[11].Id, employees[17].Id, superAdmin.Id, sampleAdmin.Id,
            now.AddDays(-180), now.AddDays(-3), AssetCondition.Good, AssetCondition.Damaged, true,
            "Vertical display flicker on HDMI port", "Support bay display", "Queued for panel replacement");
        assets[11].Status = AssetStatus.UnderRepair;
        assets[11].CurrentCondition = AssetCondition.Damaged;
        assignments.Add(damagedMonitor);

        assets[24].Status = AssetStatus.UnderRepair;
        assets[24].CurrentCondition = AssetCondition.MinorDamage;
        assets[5].Status = AssetStatus.Retired;

        var activePairs = new (int AssetIdx, int EmpIdx, int DaysAgo, string Remarks)[]
        {
            (0, 0, 45, "Primary engineering workstation"),
            (1, 1, 35, "Tech lead MacBook assignment"),
            (2, 2, 28, "Backend development laptop"),
            (6, 6, 20, "Systems admin desktop tower"),
            (8, 0, 45, "Dual-screen workstation monitor"),
            (9, 1, 35, "Desk QHD display"),
            (12, 0, 15, "Wireless keyboard for desk setup"),
            (14, 0, 15, "Wireless mouse for desk setup"),
            (16, 14, 12, "Field sales corporate phone"),
            (18, 1, 35, "Thunderbolt dock for MacBook"),
            (20, 17, 10, "Support lead headset"),
            (25, 11, 60, "Ergonomic chair for finance bay"),
            (27, 1, 35, "Standing desk setup")
        };

        var activeAssignments = new List<AssetAssignment>();
        foreach (var (assetIdx, empIdx, daysAgo, remarks) in activePairs)
        {
            var actor = daysAgo % 2 == 0 ? superAdmin : sampleAdmin;
            var assignment = new AssetAssignment
            {
                AssetId = assets[assetIdx].Id,
                EmployeeId = employees[empIdx].Id,
                AssignedByUserId = actor.Id,
                AssignedOn = now.AddDays(-daysAgo),
                ConditionAtIssue = assets[assetIdx].CurrentCondition,
                IssueRemarks = remarks,
                CreatedOn = now.AddDays(-daysAgo),
                CreatedByUserId = actor.Id
            };
            assets[assetIdx].Status = AssetStatus.Assigned;
            assignments.Add(assignment);
            activeAssignments.Add(assignment);
        }

        await _dbContext.AssetAssignments.AddRangeAsync(assignments, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var history = new List<AssetHistory>();
        AddReturnCycleHistory(history, assets[3], employees[3], pastGood, sampleAdmin, sampleAdmin);
        AddReturnCycleHistory(history, assets[4], employees[5], damagedLaptop, sampleAdmin, sampleAdmin);
        AddReturnCycleHistory(history, assets[11], employees[17], damagedMonitor, superAdmin, sampleAdmin);

        history.Add(new AssetHistory
        {
            AssetId = assets[24].Id,
            EventType = AssetHistoryEventType.SentToRepair,
            Description = string.Format(AppMessages.HistorySentToRepair, superAdmin.FullName, "RAID controller battery warning"),
            PerformedByUserId = superAdmin.Id,
            EventOn = now.AddDays(-5)
        });

        history.Add(new AssetHistory
        {
            AssetId = assets[5].Id,
            EventType = AssetHistoryEventType.Retired,
            Description = string.Format(AppMessages.HistoryAssetRetired, superAdmin.FullName, "End of hardware lifecycle (motherboard failure)"),
            PerformedByUserId = superAdmin.Id,
            EventOn = now.AddDays(-14)
        });

        foreach (var assignment in activeAssignments)
        {
            var asset = assets.First(a => a.Id == assignment.AssetId);
            var emp = employees.First(e => e.Id == assignment.EmployeeId);
            var actor = assignment.AssignedByUserId == superAdmin.Id ? superAdmin : sampleAdmin;

            history.Add(new AssetHistory
            {
                AssetId = asset.Id,
                EventType = AssetHistoryEventType.Assigned,
                Description = string.Format(AppMessages.HistoryAssetAssigned, emp.FullName, emp.Department, actor.FullName),
                EmployeeId = emp.Id,
                AssignmentId = assignment.Id,
                PerformedByUserId = actor.Id,
                EventOn = assignment.AssignedOn
            });
        }

        await _dbContext.AssetHistories.AddRangeAsync(history, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    private static AssetAssignment CreateReturnedAssignment(
        int assetId,
        int employeeId,
        int assignedByUserId,
        int collectedByUserId,
        DateTime assignedOn,
        DateTime returnedOn,
        AssetCondition issueCondition,
        AssetCondition returnCondition,
        bool hasDamage,
        string? damageNotes,
        string issueRemarks,
        string returnRemarks)
    {
        return new AssetAssignment
        {
            AssetId = assetId,
            EmployeeId = employeeId,
            AssignedByUserId = assignedByUserId,
            AssignedOn = assignedOn,
            ConditionAtIssue = issueCondition,
            IssueRemarks = issueRemarks,
            ReturnedOn = returnedOn,
            CollectedByUserId = collectedByUserId,
            ConditionAtReturn = returnCondition,
            HasDamage = hasDamage,
            DamageNotes = damageNotes,
            ReturnRemarks = returnRemarks,
            CreatedOn = assignedOn,
            CreatedByUserId = assignedByUserId
        };
    }

    private static void AddReturnCycleHistory(
        List<AssetHistory> historyList,
        Asset asset,
        Employee employee,
        AssetAssignment assignment,
        User issuedBy,
        User collectedBy)
    {
        historyList.Add(new AssetHistory
        {
            AssetId = asset.Id,
            EventType = AssetHistoryEventType.Assigned,
            Description = string.Format(AppMessages.HistoryAssetAssigned, employee.FullName, employee.Department, issuedBy.FullName),
            EmployeeId = employee.Id,
            AssignmentId = assignment.Id,
            PerformedByUserId = issuedBy.Id,
            EventOn = assignment.AssignedOn
        });

        historyList.Add(new AssetHistory
        {
            AssetId = asset.Id,
            EventType = AssetHistoryEventType.Collected,
            Description = string.Format(
                AppMessages.HistoryAssetCollected,
                employee.FullName,
                employee.Department,
                collectedBy.FullName,
                assignment.ConditionAtReturn),
            EmployeeId = employee.Id,
            AssignmentId = assignment.Id,
            PerformedByUserId = collectedBy.Id,
            EventOn = assignment.ReturnedOn!.Value
        });

        if (assignment.HasDamage)
        {
            historyList.Add(new AssetHistory
            {
                AssetId = asset.Id,
                EventType = AssetHistoryEventType.DamageReported,
                Description = string.Format(AppMessages.HistoryDamageReported, collectedBy.FullName, assignment.DamageNotes),
                EmployeeId = employee.Id,
                AssignmentId = assignment.Id,
                PerformedByUserId = collectedBy.Id,
                EventOn = assignment.ReturnedOn!.Value.AddSeconds(1)
            });
        }
    }

    private static Category BuildCategory(
        string name,
        string code,
        string description,
        bool requiresSerial,
        List<object> fields,
        int createdByUserId,
        DateTime now)
    {
        return new Category
        {
            Name = name,
            Code = code,
            Description = description,
            RequiresSerialNumber = requiresSerial,
            FieldTemplateJson = JsonSerializer.Serialize(fields, JsonOptions),
            IsActive = true,
            CreatedOn = now.AddDays(-85),
            CreatedByUserId = createdByUserId
        };
    }

    private static object Field(string key, string label, string type, bool required, string[]? options = null)
    {
        return new { key, label, type, required, options };
    }

    private async Task SeedClientWorkflowAsync(DateTime now, CancellationToken cancellationToken)
    {
        var actor = await _dbContext.Users.AsNoTracking()
            .OrderBy(u => u.Id)
            .FirstOrDefaultAsync(cancellationToken);

        if (actor is null)
        {
            return;
        }

        var categories = await _dbContext.Categories.AsNoTracking()
            .Where(c => c.IsActive)
            .ToDictionaryAsync(c => c.Code, c => c, cancellationToken);

        var employees = await _dbContext.Employees.AsNoTracking()
            .Where(e => e.IsActive)
            .OrderBy(e => e.Id)
            .Take(8)
            .ToListAsync(cancellationToken);

        if (categories.Count == 0 || employees.Count < 4)
        {
            return;
        }

        var clients = new List<Client>
        {
            new()
            {
                Code = "CLI-1",
                Name = "Acme FinTech Pvt Ltd",
                ContactPersonName = "Rajesh Sharma",
                ContactEmail = "rajesh.sharma@acmefintech.com",
                ContactPhone = "+91-9820901001",
                Address = "Bandra Kurla Complex, Mumbai",
                Notes = "Enterprise banking application client",
                IsActive = true,
                CreatedOn = now.AddDays(-60),
                CreatedByUserId = actor.Id
            },
            new()
            {
                Code = "CLI-2",
                Name = "Meridian Health Systems",
                ContactPersonName = "Anjali Deshmukh",
                ContactEmail = "anjali.d@meridianhealth.io",
                ContactPhone = "+91-9820901002",
                Address = "Hinjewadi Phase 2, Pune",
                Notes = "Clinical telemetry hardware partner",
                IsActive = true,
                CreatedOn = now.AddDays(-45),
                CreatedByUserId = actor.Id
            },
            new()
            {
                Code = "CLI-3",
                Name = "Orion Logistics Group",
                ContactPersonName = "Vikram Kulkarni",
                ContactEmail = "vikram.k@orionlogistics.com",
                ContactPhone = "+91-9820901003",
                Address = "Whitefield Tech Park, Bengaluru",
                Notes = "Fleet operations client-supplied devices",
                IsActive = true,
                CreatedOn = now.AddDays(-30),
                CreatedByUserId = actor.Id
            }
        };

        await _dbContext.Clients.AddRangeAsync(clients, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var counters = new Dictionary<string, int>();
        Asset NewClientAsset(
            Client owner,
            string catCode,
            string? serial,
            string name,
            string brand,
            string model,
            int receivedDaysAgo,
            int? warrantyDaysFromNow,
            string location,
            AssetCondition condition,
            object specs)
        {
            counters.TryGetValue(catCode, out var seq);
            seq++;
            counters[catCode] = seq;

            return new Asset
            {
                AssetTag = $"CLT-{catCode}-{seq:D5}",
                SerialNumber = serial,
                Name = name,
                Brand = brand,
                Model = model,
                CategoryId = categories[catCode].Id,
                ClientId = owner.Id,
                PurchaseDate = now.Date.AddDays(-receivedDaysAgo),
                Cost = 0m,
                WarrantyExpiryDate = warrantyDaysFromNow.HasValue ? now.Date.AddDays(warrantyDaysFromNow.Value) : null,
                Location = location,
                Status = AssetStatus.Available,
                CurrentCondition = condition,
                SpecsJson = JsonSerializer.Serialize(specs, JsonOptions),
                Notes = $"Client-owned equipment ({owner.Code})",
                CreatedOn = now.AddDays(-receivedDaysAgo),
                CreatedByUserId = actor.Id
            };
        }

        var clientAssets = new List<Asset>
        {
            NewClientAsset(clients[0], "LAP", "SN-CLT-ACME-LAP-01", "Acme ThinkPad X1 Carbon", "Lenovo", "ThinkPad X1 Gen 11", 50, 20, "Zest Client Vault A", AssetCondition.Good, new { ram = "32GB", processor = "Intel Core i7-1365U", storage = "1TB SSD", os = "Windows 11 Pro" }),
            NewClientAsset(clients[0], "LAP", "SN-CLT-ACME-LAP-02", "Acme MacBook Pro 14", "Apple", "MacBook Pro M3", 40, 200, "Engineering Bay 2", AssetCondition.New, new { ram = "18GB", processor = "Apple M3 Pro", storage = "512GB SSD", os = "macOS Sonoma" }),
            NewClientAsset(clients[0], "MON", "SN-CLT-ACME-MON-01", "Acme Dell UltraSharp 27", "Dell", "U2723QE", 35, 180, "Engineering Bay 2", AssetCondition.Good, new { screenSize = "27 inch", resolution = "3840x2160", panelType = "IPS" }),
            NewClientAsset(clients[1], "LAP", "SN-CLT-MER-LAP-01", "Meridian Latitude 7440", "Dell", "Latitude 7440", 30, 12, "Client Repair Bench", AssetCondition.MinorDamage, new { ram = "16GB", processor = "Intel Core i5-1345U", storage = "512GB SSD", os = "Windows 11 Pro" }),
            NewClientAsset(clients[1], "MOB", "SN-CLT-MER-MOB-01", "Meridian iPad / Test iPhone 15", "Apple", "iPhone 15", 25, 220, "QA Mobile Lab", AssetCondition.New, new { os = "iOS", storage = "256GB" }),
            NewClientAsset(clients[1], "DOC", "SN-CLT-MER-DOC-01", "Meridian CalDigit TS4 Dock", "CalDigit", "TS4", 22, 120, "Zest Client Vault B", AssetCondition.Good, new { ports = "18-port Thunderbolt 4", powerDeliveryWatts = 98 }),
            NewClientAsset(clients[2], "LAP", "SN-CLT-ORI-LAP-01", "Orion HP EliteBook 840", "HP", "EliteBook 840 G10", 18, 250, "Backend Pod 1", AssetCondition.Refurbished, new { ram = "16GB", processor = "Intel Core i7-1355U", storage = "512GB SSD", os = "Windows 11 Pro" }),
            NewClientAsset(clients[2], "MOB", "SN-CLT-ORI-MOB-01", "Orion Galaxy S24 Test Unit", "Samsung", "Galaxy S24", 16, 15, "QA Mobile Lab", AssetCondition.Good, new { os = "Android", storage = "256GB" }),
            NewClientAsset(clients[2], "MON", "SN-CLT-ORI-MON-01", "Orion LG Ergo 27", "LG", "27QN880", 90, -10, "Client Archive Shelf", AssetCondition.NotWorking, new { screenSize = "27 inch", resolution = "2560x1440", panelType = "IPS" }),
            NewClientAsset(clients[0], "KBD", null, "Acme Keychron K8 Pro", "Keychron", "K8 Pro", 10, null, "Zest Client Vault A", AssetCondition.New, new { layout = "TKL 80%", wireless = true })
        };

        await _dbContext.Assets.AddRangeAsync(clientAssets, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var clientLookup = clients.ToDictionary(c => c.Id, c => c);
        var history = clientAssets.Select(a => new AssetHistory
        {
            AssetId = a.Id,
            EventType = AssetHistoryEventType.Created,
            Description = string.Format(AppMessages.HistoryClientAssetCreated, a.Name, a.AssetTag, clientLookup[a.ClientId!.Value].Name, actor.FullName),
            PerformedByUserId = actor.Id,
            EventOn = a.CreatedOn
        }).ToList();

        var damagedReturn = CreateReturnedAssignment(
            clientAssets[3].Id, employees[3].Id, actor.Id, actor.Id,
            now.AddDays(-28), now.AddDays(-4),
            AssetCondition.Good, AssetCondition.MinorDamage, true,
            "USB-C charging port intermittent after field test",
            "Client UAT verification", "Logged for vendor warranty service");
        clientAssets[3].Status = AssetStatus.UnderRepair;
        clientAssets[3].CurrentCondition = AssetCondition.MinorDamage;

        clientAssets[8].Status = AssetStatus.Retired;

        var activePairs = new (int AssetIdx, int EmpIdx, int DaysAgo, string Remarks)[]
        {
            (1, 0, 20, "Client sprint development laptop"),
            (2, 0, 20, "Client dual-display setup"),
            (4, 3, 14, "Meridian iOS QA testing device"),
            (6, 2, 10, "Orion backend integration workstation")
        };

        var assignments = new List<AssetAssignment> { damagedReturn };
        var activeAssignments = new List<AssetAssignment>();

        foreach (var (assetIdx, empIdx, daysAgo, remarks) in activePairs)
        {
            var assignment = new AssetAssignment
            {
                AssetId = clientAssets[assetIdx].Id,
                EmployeeId = employees[empIdx].Id,
                AssignedByUserId = actor.Id,
                AssignedOn = now.AddDays(-daysAgo),
                ConditionAtIssue = clientAssets[assetIdx].CurrentCondition,
                IssueRemarks = remarks,
                CreatedOn = now.AddDays(-daysAgo),
                CreatedByUserId = actor.Id
            };
            clientAssets[assetIdx].Status = AssetStatus.Assigned;
            assignments.Add(assignment);
            activeAssignments.Add(assignment);
        }

        await _dbContext.AssetAssignments.AddRangeAsync(assignments, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        AddReturnCycleHistory(history, clientAssets[3], employees[3], damagedReturn, actor, actor);

        history.Add(new AssetHistory
        {
            AssetId = clientAssets[8].Id,
            EventType = AssetHistoryEventType.Retired,
            Description = string.Format(AppMessages.HistoryAssetRetired, actor.FullName, "Client hardware decommissioned and returned off-ledger"),
            PerformedByUserId = actor.Id,
            EventOn = now.AddDays(-6)
        });

        foreach (var assignment in activeAssignments)
        {
            var emp = employees.First(e => e.Id == assignment.EmployeeId);
            history.Add(new AssetHistory
            {
                AssetId = assignment.AssetId,
                EventType = AssetHistoryEventType.Assigned,
                Description = string.Format(AppMessages.HistoryAssetAssigned, emp.FullName, emp.Department, actor.FullName),
                EmployeeId = emp.Id,
                AssignmentId = assignment.Id,
                PerformedByUserId = actor.Id,
                EventOn = assignment.AssignedOn
            });
        }

        await _dbContext.AssetHistories.AddRangeAsync(history, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    #endregion
}

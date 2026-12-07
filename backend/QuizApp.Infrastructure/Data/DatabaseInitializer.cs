using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using QuizApp.Infrastructure.Seed;

namespace QuizApp.Infrastructure.Data;

public static class DatabaseInitializer
{
    /// <summary>
    /// Applies EF Core migrations (or creates the schema when no migration exists yet)
    /// and seeds the 40-question pool when the Questions table is empty.
    /// </summary>
    public static async Task InitializeAsync(IServiceProvider services, CancellationToken ct = default)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<QuizDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("DatabaseInitializer");

        if (db.Database.GetMigrations().Any())
        {
            logger.LogInformation("Applying EF Core migrations to LocalDB...");
            await db.Database.MigrateAsync(ct);
        }
        else
        {
            logger.LogWarning("No migrations found; creating schema with EnsureCreated. Run 'dotnet ef migrations add InitialCreate' to switch to migrations.");
            await db.Database.EnsureCreatedAsync(ct);
        }

        await DataSeeder.SeedAsync(db, logger, ct);
    }
}

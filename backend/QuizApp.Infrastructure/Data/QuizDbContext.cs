using Microsoft.EntityFrameworkCore;
using QuizApp.Core.Entities;

namespace QuizApp.Infrastructure.Data;

public class QuizDbContext : DbContext
{
    public QuizDbContext(DbContextOptions<QuizDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<UserSession> UserSessions => Set<UserSession>();
    public DbSet<Topic> Topics => Set<Topic>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<QuizAttempt> QuizAttempts => Set<QuizAttempt>();
    public DbSet<QuizAttemptAnswer> QuizAttemptAnswers => Set<QuizAttemptAnswer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Username).HasMaxLength(32).IsRequired();
            e.Property(x => x.Email).HasMaxLength(256).IsRequired();
            e.Property(x => x.PasswordHash).HasMaxLength(256).IsRequired();
            e.Property(x => x.PreferredLevel).HasConversion<int>();
            e.HasIndex(x => x.Username).IsUnique();
            e.HasIndex(x => x.Email).IsUnique();
        });

        modelBuilder.Entity<UserSession>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.SessionToken).HasMaxLength(128).IsRequired();
            e.HasIndex(x => x.SessionToken).IsUnique();
            e.HasOne(x => x.User)
                .WithMany(u => u.Sessions)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Topic>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(128).IsRequired();
            e.Property(x => x.Description).HasMaxLength(512);
            e.Property(x => x.Level).HasConversion<int>();
            e.HasIndex(x => new { x.Level, x.Name }).IsUnique();
        });

        modelBuilder.Entity<Question>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Level).HasConversion<int>();
            e.Property(x => x.QuestionText).HasMaxLength(512).IsRequired();
            e.Property(x => x.OptionA).HasMaxLength(256).IsRequired();
            e.Property(x => x.OptionB).HasMaxLength(256).IsRequired();
            e.Property(x => x.OptionC).HasMaxLength(256).IsRequired();
            e.Property(x => x.OptionD).HasMaxLength(256).IsRequired();
            e.Property(x => x.CorrectOption).HasMaxLength(1).IsRequired();
            e.Property(x => x.TurkishExplanation).HasMaxLength(1024).IsRequired();
            e.HasIndex(x => x.Level);
            e.HasOne(x => x.Topic)
                .WithMany(t => t.Questions)
                .HasForeignKey(x => x.TopicId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<QuizAttempt>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Level).HasConversion<int>();
            e.HasIndex(x => new { x.UserId, x.Level, x.CompletedAt });
            e.HasOne(x => x.User)
                .WithMany(u => u.QuizAttempts)
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            // Restrict avoids SQL Server "multiple cascade paths" (Topic -> Question -> Answer and Topic -> Attempt -> Answer).
            e.HasOne(x => x.Topic)
                .WithMany()
                .HasForeignKey(x => x.TopicId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<QuizAttemptAnswer>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.SelectedOption).HasMaxLength(1);
            e.HasIndex(x => new { x.QuizAttemptId, x.QuestionId }).IsUnique();
            e.HasOne(x => x.QuizAttempt)
                .WithMany(a => a.Answers)
                .HasForeignKey(x => x.QuizAttemptId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Question)
                .WithMany()
                .HasForeignKey(x => x.QuestionId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}

using Microsoft.EntityFrameworkCore;
using QuizApp.Core.Common;
using QuizApp.Core.DTOs;
using QuizApp.Core.Enums;
using QuizApp.Core.Interfaces;
using QuizApp.Infrastructure.Data;
using QuizApp.Services.Auth;
using QuizApp.Services.Quiz;

namespace QuizApp.Services.Stats;

public class StatsService : IStatsService
{
    private readonly QuizDbContext _db;

    public StatsService(QuizDbContext db)
    {
        _db = db;
    }

    public async Task<UserStatsDto> GetStatsAsync(Guid userId, CancellationToken ct = default)
    {
        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId, ct)
                   ?? throw AppException.NotFound("Kullanıcı bulunamadı.");

        var attempts = await _db.QuizAttempts.AsNoTracking()
            .Where(a => a.UserId == userId && a.CompletedAt != null)
            .Select(a => new
            {
                a.Id,
                a.Level,
                TopicName = a.Topic != null ? a.Topic.Name : null,
                a.IsReviewMode,
                a.Score,
                a.CorrectCount,
                a.TotalQuestions,
                CompletedAt = a.CompletedAt!.Value
            })
            .ToListAsync(ct);

        var levels = Enum.GetValues<DifficultyLevel>()
            .Select(level =>
            {
                var items = attempts.Where(a => a.Level == level).ToList();
                var answered = items.Sum(a => a.TotalQuestions);
                var correct = items.Sum(a => a.CorrectCount);
                return new LevelStatDto(
                    (int)level,
                    LevelInfo.DisplayName(level),
                    items.Count,
                    answered,
                    correct,
                    answered == 0 ? 0 : (int)Math.Round(correct * 100.0 / answered, MidpointRounding.AwayFromZero),
                    items.Count == 0 ? 0 : items.Max(a => a.Score));
            })
            .ToList();

        var recent = attempts
            .OrderByDescending(a => a.CompletedAt)
            .Take(10)
            .Select(a => new RecentAttemptDto(
                a.Id, (int)a.Level, a.TopicName, a.IsReviewMode, a.Score, a.CorrectCount, a.TotalQuestions, a.CompletedAt))
            .ToList();

        var mistakeCount = (await MistakeQuery.GetAsync(_db, userId, null, ct)).Count;

        return new UserStatsDto(
            user.TotalScore,
            attempts.Count,
            (int)user.PreferredLevel,
            mistakeCount,
            levels,
            recent);
    }

    public async Task<UserProfileDto> UpdatePreferredLevelAsync(Guid userId, int level, CancellationToken ct = default)
    {
        if (!LevelInfo.IsValid(level))
        {
            throw AppException.BadRequest("Seviye 1, 2 veya 3 olmalıdır.");
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId, ct)
                   ?? throw AppException.NotFound("Kullanıcı bulunamadı.");

        user.PreferredLevel = (DifficultyLevel)level;
        await _db.SaveChangesAsync(ct);
        return UserMapper.ToProfile(user);
    }
}

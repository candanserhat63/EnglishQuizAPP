using Microsoft.EntityFrameworkCore;
using QuizApp.Core.DTOs;
using QuizApp.Core.Enums;
using QuizApp.Core.Interfaces;
using QuizApp.Infrastructure.Data;

namespace QuizApp.Services.Quiz;

public class LevelService : ILevelService
{
    private readonly QuizDbContext _db;

    public LevelService(QuizDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<TopicDto>> GetTopicsAsync(DifficultyLevel level, CancellationToken ct = default)
    {
        return await _db.Topics
            .AsNoTracking()
            .Where(t => t.Level == level)
            .OrderBy(t => t.Id)
            .Select(t => new TopicDto(t.Id, t.Name, (int)t.Level, t.Description, t.Questions.Count))
            .ToListAsync(ct);
    }
}

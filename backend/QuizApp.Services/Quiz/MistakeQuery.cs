using Microsoft.EntityFrameworkCore;
using QuizApp.Core.Enums;
using QuizApp.Infrastructure.Data;

namespace QuizApp.Services.Quiz;

/// <summary>
/// A question counts as a "mistake" while the user's most recent answer to it is wrong.
/// Answering it correctly later (e.g. in Review Mode) removes it from the list.
/// </summary>
internal static class MistakeQuery
{
    internal sealed record MistakeInfo(Guid QuestionId, string? LastSelectedOption, DateTime LastAnsweredAt, int WrongCount);

    public static async Task<List<MistakeInfo>> GetAsync(QuizDbContext db, Guid userId, DifficultyLevel? level, CancellationToken ct)
    {
        var query = db.QuizAttemptAnswers
            .AsNoTracking()
            .Where(a => a.QuizAttempt.UserId == userId && a.SelectedOption != null && a.AnsweredAt != null);

        if (level is { } lvl)
        {
            query = query.Where(a => a.Question.Level == lvl);
        }

        var answers = await query
            .Select(a => new { a.QuestionId, a.SelectedOption, a.IsCorrect, AnsweredAt = a.AnsweredAt!.Value })
            .ToListAsync(ct);

        return answers
            .GroupBy(a => a.QuestionId)
            .Select(g =>
            {
                var last = g.OrderByDescending(a => a.AnsweredAt).First();
                return new { Last = last, WrongCount = g.Count(a => !a.IsCorrect) };
            })
            .Where(x => !x.Last.IsCorrect)
            .OrderByDescending(x => x.Last.AnsweredAt)
            .Select(x => new MistakeInfo(x.Last.QuestionId, x.Last.SelectedOption, x.Last.AnsweredAt, x.WrongCount))
            .ToList();
    }
}

using Microsoft.EntityFrameworkCore;
using QuizApp.Core.Common;
using QuizApp.Core.DTOs;
using QuizApp.Core.Entities;
using QuizApp.Core.Enums;
using QuizApp.Core.Interfaces;
using QuizApp.Infrastructure.Data;

namespace QuizApp.Services.Quiz;

public class QuizEngine : IQuizEngine
{
    private const int LevelUpThresholdPercent = 80;
    private const int LevelUpRequiredStreak = 2;
    private static readonly int[] AllowedQuestionCounts = { 5, 10 };

    private readonly QuizDbContext _db;

    public QuizEngine(QuizDbContext db)
    {
        _db = db;
    }

    public async Task<StartQuizResponse> StartAsync(Guid userId, StartQuizRequest request, CancellationToken ct = default)
    {
        if (!LevelInfo.IsValid(request.Level))
        {
            throw AppException.BadRequest("Seviye 1, 2 veya 3 olmalıdır.");
        }

        if (!AllowedQuestionCounts.Contains(request.QuestionCount))
        {
            throw AppException.BadRequest("Soru sayısı 5 veya 10 olmalıdır.");
        }

        var level = (DifficultyLevel)request.Level;
        var pool = _db.Questions.AsNoTracking().Include(q => q.Topic).Where(q => q.Level == level);

        if (request.TopicId is { } topicId)
        {
            var topicOk = await _db.Topics.AnyAsync(t => t.Id == topicId && t.Level == level, ct);
            if (!topicOk)
            {
                throw AppException.NotFound("Seçilen konu bu seviyede bulunamadı.");
            }

            pool = pool.Where(q => q.TopicId == topicId);
        }

        if (request.MistakesOnly)
        {
            var mistakeIds = (await MistakeQuery.GetAsync(_db, userId, level, ct)).Select(m => m.QuestionId).ToList();
            pool = pool.Where(q => mistakeIds.Contains(q.Id));
        }

        var candidates = await pool.ToListAsync(ct);
        if (candidates.Count == 0)
        {
            throw AppException.NotFound(request.MistakesOnly
                ? "Bu seviyede tekrar edilecek yanlış sorunuz yok."
                : "Bu seçim için soru bulunamadı.");
        }

        // Do not prioritise questions the user already answered correctly at this level:
        // unseen / previously-missed questions are picked first, each group shuffled.
        var alreadyCorrect = (await _db.QuizAttemptAnswers
                .AsNoTracking()
                .Where(a => a.QuizAttempt.UserId == userId && a.IsCorrect && a.Question.Level == level)
                .Select(a => a.QuestionId)
                .Distinct()
                .ToListAsync(ct))
            .ToHashSet();

        var selected = candidates
            .OrderBy(q => alreadyCorrect.Contains(q.Id) ? 1 : 0)
            .ThenBy(_ => Random.Shared.Next())
            .Take(request.QuestionCount)
            .ToArray();
        Random.Shared.Shuffle(selected); // final question order

        var attempt = new QuizAttempt
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Level = level,
            TopicId = request.TopicId,
            IsReviewMode = request.MistakesOnly,
            StartedAt = DateTime.UtcNow,
            TotalQuestions = selected.Length
        };

        for (var i = 0; i < selected.Length; i++)
        {
            attempt.Answers.Add(new QuizAttemptAnswer
            {
                Id = Guid.NewGuid(),
                QuestionId = selected[i].Id,
                OrderIndex = i
            });
        }

        _db.QuizAttempts.Add(attempt);
        await _db.SaveChangesAsync(ct);

        var questions = selected
            .Select((q, i) => new QuizQuestionDto(q.Id, i, q.Topic.Name, q.QuestionText, ShuffledOptions(q)))
            .ToList();

        return new StartQuizResponse(
            attempt.Id,
            (int)level,
            request.TopicId,
            attempt.IsReviewMode,
            LevelInfo.PointsPerCorrect(level),
            questions);
    }

    public async Task<SubmitAnswerResponse> SubmitAnswerAsync(Guid userId, Guid attemptId, SubmitAnswerRequest request, CancellationToken ct = default)
    {
        var attempt = await _db.QuizAttempts.AsNoTracking()
                          .FirstOrDefaultAsync(a => a.Id == attemptId && a.UserId == userId, ct)
                      ?? throw AppException.NotFound("Test bulunamadı.");

        if (attempt.CompletedAt is not null)
        {
            throw AppException.BadRequest("Bu test zaten tamamlandı.");
        }

        var answer = await _db.QuizAttemptAnswers
                         .Include(a => a.Question)
                         .FirstOrDefaultAsync(a => a.QuizAttemptId == attemptId && a.QuestionId == request.QuestionId, ct)
                     ?? throw AppException.NotFound("Soru bu teste ait değil.");

        if (answer.SelectedOption is not null)
        {
            throw AppException.BadRequest("Bu soru zaten cevaplandı.");
        }

        var selected = request.SelectedOption.Trim().ToUpperInvariant();
        if (!Question.OptionKeys.Contains(selected))
        {
            throw AppException.BadRequest("Seçilen şık A, B, C veya D olmalıdır.");
        }

        var question = answer.Question;
        answer.SelectedOption = selected;
        answer.IsCorrect = selected == question.CorrectOption;
        answer.AnsweredAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return new SubmitAnswerResponse(
            question.Id,
            selected,
            answer.IsCorrect,
            question.CorrectOption,
            question.GetOptionText(question.CorrectOption),
            question.TurkishExplanation);
    }

    public async Task<FinishQuizResponse> FinishAsync(Guid userId, Guid attemptId, CancellationToken ct = default)
    {
        var attempt = await _db.QuizAttempts
                          .Include(a => a.Answers).ThenInclude(x => x.Question).ThenInclude(q => q.Topic)
                          .FirstOrDefaultAsync(a => a.Id == attemptId && a.UserId == userId, ct)
                      ?? throw AppException.NotFound("Test bulunamadı.");

        var user = await _db.Users.FirstAsync(u => u.Id == userId, ct);

        // Idempotent: finishing twice returns the same result without adding points again.
        if (attempt.CompletedAt is null)
        {
            var correct = attempt.Answers.Count(a => a.IsCorrect);
            attempt.CorrectCount = correct;
            attempt.TotalQuestions = attempt.Answers.Count;
            attempt.Score = correct * LevelInfo.PointsPerCorrect(attempt.Level); // wrong / blank answers never subtract
            attempt.CompletedAt = DateTime.UtcNow;
            user.TotalScore += attempt.Score;
            await _db.SaveChangesAsync(ct);
        }

        var (levelUp, suggested) = await CheckLevelUpAsync(user, attempt, ct);

        var answered = attempt.Answers.Count(a => a.SelectedOption is not null);
        var review = attempt.Answers
            .OrderBy(a => a.OrderIndex)
            .Select(a => new AnswerReviewDto(
                a.QuestionId,
                a.OrderIndex,
                a.Question.Topic.Name,
                a.Question.QuestionText,
                OrderedOptions(a.Question),
                a.SelectedOption,
                a.Question.CorrectOption,
                a.IsCorrect,
                a.Question.TurkishExplanation))
            .ToList();

        return new FinishQuizResponse(
            attempt.Id,
            (int)attempt.Level,
            attempt.IsReviewMode,
            attempt.TotalQuestions,
            attempt.CorrectCount,
            answered - attempt.CorrectCount,
            attempt.TotalQuestions - answered,
            Percent(attempt.CorrectCount, attempt.TotalQuestions),
            attempt.Score,
            user.TotalScore,
            levelUp,
            suggested,
            review);
    }

    public async Task<IReadOnlyList<MistakeDto>> GetMistakesAsync(Guid userId, int? level, CancellationToken ct = default)
    {
        if (level is { } l && !LevelInfo.IsValid(l))
        {
            throw AppException.BadRequest("Seviye 1, 2 veya 3 olmalıdır.");
        }

        var mistakes = await MistakeQuery.GetAsync(_db, userId, (DifficultyLevel?)level, ct);
        if (mistakes.Count == 0)
        {
            return Array.Empty<MistakeDto>();
        }

        var ids = mistakes.Select(m => m.QuestionId).ToList();
        var questions = await _db.Questions.AsNoTracking()
            .Include(q => q.Topic)
            .Where(q => ids.Contains(q.Id))
            .ToDictionaryAsync(q => q.Id, ct);

        return mistakes
            .Where(m => questions.ContainsKey(m.QuestionId))
            .Select(m =>
            {
                var q = questions[m.QuestionId];
                return new MistakeDto(
                    q.Id,
                    (int)q.Level,
                    q.Topic.Name,
                    q.QuestionText,
                    OrderedOptions(q),
                    m.LastSelectedOption,
                    q.CorrectOption,
                    q.TurkishExplanation,
                    m.WrongCount,
                    m.LastAnsweredAt);
            })
            .ToList();
    }

    /// <summary>
    /// Suggest the next level when the user's last two regular (non-review) quizzes at this level
    /// both scored at least 80%, and the level is not below the user's current preferred level.
    /// </summary>
    private async Task<(bool Suggested, int? Level)> CheckLevelUpAsync(User user, QuizAttempt attempt, CancellationToken ct)
    {
        if (attempt.IsReviewMode || attempt.Level >= DifficultyLevel.Advanced || attempt.Level < user.PreferredLevel)
        {
            return (false, null);
        }

        var lastTwo = await _db.QuizAttempts.AsNoTracking()
            .Where(a => a.UserId == user.Id && a.Level == attempt.Level && !a.IsReviewMode && a.CompletedAt != null)
            .OrderByDescending(a => a.CompletedAt)
            .Take(LevelUpRequiredStreak)
            .Select(a => new { a.CorrectCount, a.TotalQuestions })
            .ToListAsync(ct);

        var passed = lastTwo.Count == LevelUpRequiredStreak &&
                     lastTwo.All(a => a.TotalQuestions > 0 && a.CorrectCount * 100 >= LevelUpThresholdPercent * a.TotalQuestions);

        return passed ? (true, (int)attempt.Level + 1) : (false, null);
    }

    private static IReadOnlyList<QuizOptionDto> OrderedOptions(Question q) =>
        Question.OptionKeys.Select(k => new QuizOptionDto(k, q.GetOptionText(k))).ToList();

    /// <summary>Options keep their original key (A-D) so answers stay verifiable, but their display order is shuffled.</summary>
    private static IReadOnlyList<QuizOptionDto> ShuffledOptions(Question q)
    {
        var options = Question.OptionKeys.Select(k => new QuizOptionDto(k, q.GetOptionText(k))).ToArray();
        Random.Shared.Shuffle(options);
        return options;
    }

    private static int Percent(int part, int total) =>
        total == 0 ? 0 : (int)Math.Round(part * 100.0 / total, MidpointRounding.AwayFromZero);
}

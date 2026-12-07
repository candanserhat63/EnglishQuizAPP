using System.ComponentModel.DataAnnotations;

namespace QuizApp.Core.DTOs;

public record LevelStatDto(
    int Level,
    string LevelName,
    int CompletedQuizzes,
    int AnsweredQuestions,
    int CorrectAnswers,
    int SuccessRate,
    int BestScore);

public record RecentAttemptDto(
    Guid AttemptId,
    int Level,
    string? TopicName,
    bool IsReviewMode,
    int Score,
    int CorrectCount,
    int TotalQuestions,
    DateTime CompletedAt);

public record UserStatsDto(
    int TotalScore,
    int CompletedQuizzes,
    int PreferredLevel,
    int MistakeCount,
    IReadOnlyList<LevelStatDto> Levels,
    IReadOnlyList<RecentAttemptDto> RecentAttempts);

public class UpdatePreferredLevelRequest
{
    [Range(1, 3, ErrorMessage = "Seviye 1, 2 veya 3 olmalıdır.")]
    public int Level { get; set; }
}

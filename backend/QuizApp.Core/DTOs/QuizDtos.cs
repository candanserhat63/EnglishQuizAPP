using System.ComponentModel.DataAnnotations;

namespace QuizApp.Core.DTOs;

public record TopicDto(int Id, string Name, int Level, string Description, int QuestionCount);

public class StartQuizRequest
{
    [Range(1, 3, ErrorMessage = "Seviye 1, 2 veya 3 olmalıdır.")]
    public int Level { get; set; }

    public int? TopicId { get; set; }

    /// <summary>5 or 10.</summary>
    public int QuestionCount { get; set; } = 10;

    /// <summary>Review Mode: only questions the user last answered wrong.</summary>
    public bool MistakesOnly { get; set; }
}

public record QuizOptionDto(string Key, string Text);

public record QuizQuestionDto(
    Guid Id,
    int OrderIndex,
    string TopicName,
    string QuestionText,
    IReadOnlyList<QuizOptionDto> Options);

public record StartQuizResponse(
    Guid AttemptId,
    int Level,
    int? TopicId,
    bool IsReviewMode,
    int PointsPerQuestion,
    IReadOnlyList<QuizQuestionDto> Questions);

public class SubmitAnswerRequest
{
    [Required]
    public Guid QuestionId { get; set; }

    [Required(ErrorMessage = "Bir şık seçmelisiniz.")]
    [RegularExpression("^[A-Da-d]$", ErrorMessage = "Seçilen şık A, B, C veya D olmalıdır.")]
    public string SelectedOption { get; set; } = string.Empty;
}

public record SubmitAnswerResponse(
    Guid QuestionId,
    string SelectedOption,
    bool IsCorrect,
    string CorrectOption,
    string CorrectOptionText,
    string TurkishExplanation);

public record AnswerReviewDto(
    Guid QuestionId,
    int OrderIndex,
    string TopicName,
    string QuestionText,
    IReadOnlyList<QuizOptionDto> Options,
    string? SelectedOption,
    string CorrectOption,
    bool IsCorrect,
    string TurkishExplanation);

public record FinishQuizResponse(
    Guid AttemptId,
    int Level,
    bool IsReviewMode,
    int TotalQuestions,
    int CorrectCount,
    int WrongCount,
    int UnansweredCount,
    int SuccessRate,
    int Score,
    int TotalScore,
    bool LevelUpSuggested,
    int? SuggestedLevel,
    IReadOnlyList<AnswerReviewDto> Review);

public record MistakeDto(
    Guid QuestionId,
    int Level,
    string TopicName,
    string QuestionText,
    IReadOnlyList<QuizOptionDto> Options,
    string? LastSelectedOption,
    string CorrectOption,
    string TurkishExplanation,
    int WrongCount,
    DateTime LastAnsweredAt);

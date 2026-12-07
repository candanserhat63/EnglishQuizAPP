namespace QuizApp.Core.Entities;

/// <summary>
/// One row per question in an attempt. Rows are created when the quiz starts
/// (SelectedOption = null means "not answered / skipped").
/// </summary>
public class QuizAttemptAnswer
{
    public Guid Id { get; set; }
    public Guid QuizAttemptId { get; set; }
    public QuizAttempt QuizAttempt { get; set; } = null!;
    public Guid QuestionId { get; set; }
    public Question Question { get; set; } = null!;
    public int OrderIndex { get; set; }
    public string? SelectedOption { get; set; }
    public bool IsCorrect { get; set; }
    public DateTime? AnsweredAt { get; set; }
}

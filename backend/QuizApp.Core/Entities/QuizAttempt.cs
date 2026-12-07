using QuizApp.Core.Enums;

namespace QuizApp.Core.Entities;

public class QuizAttempt
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    public DifficultyLevel Level { get; set; }
    public int? TopicId { get; set; }
    public Topic? Topic { get; set; }

    /// <summary>True when the attempt was started from the user's past mistakes (Review Mode).</summary>
    public bool IsReviewMode { get; set; }

    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    public int Score { get; set; }
    public int TotalQuestions { get; set; }
    public int CorrectCount { get; set; }

    public ICollection<QuizAttemptAnswer> Answers { get; set; } = new List<QuizAttemptAnswer>();
}

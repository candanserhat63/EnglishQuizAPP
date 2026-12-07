using QuizApp.Core.Enums;

namespace QuizApp.Core.Entities;

public class Question
{
    public static readonly string[] OptionKeys = { "A", "B", "C", "D" };

    public Guid Id { get; set; }
    public int TopicId { get; set; }
    public Topic Topic { get; set; } = null!;
    public DifficultyLevel Level { get; set; }
    public string QuestionText { get; set; } = string.Empty;
    public string OptionA { get; set; } = string.Empty;
    public string OptionB { get; set; } = string.Empty;
    public string OptionC { get; set; } = string.Empty;
    public string OptionD { get; set; } = string.Empty;
    public string CorrectOption { get; set; } = "A";
    public string TurkishExplanation { get; set; } = string.Empty;

    public string GetOptionText(string key) => key switch
    {
        "A" => OptionA,
        "B" => OptionB,
        "C" => OptionC,
        "D" => OptionD,
        _ => string.Empty
    };
}

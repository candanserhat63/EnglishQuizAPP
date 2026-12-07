using QuizApp.Core.Enums;

namespace QuizApp.Core.Entities;

public class Topic
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public DifficultyLevel Level { get; set; }
    public string Description { get; set; } = string.Empty;

    public ICollection<Question> Questions { get; set; } = new List<Question>();
}

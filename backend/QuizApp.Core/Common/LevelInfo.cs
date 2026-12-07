using QuizApp.Core.Enums;

namespace QuizApp.Core.Common;

public static class LevelInfo
{
    public static int PointsPerCorrect(DifficultyLevel level) => level switch
    {
        DifficultyLevel.Beginner => 10,
        DifficultyLevel.Intermediate => 15,
        DifficultyLevel.Advanced => 20,
        _ => 0
    };

    public static string DisplayName(DifficultyLevel level) => level switch
    {
        DifficultyLevel.Beginner => "Başlangıç",
        DifficultyLevel.Intermediate => "Orta",
        DifficultyLevel.Advanced => "İleri",
        _ => level.ToString()
    };

    public static bool IsValid(int level) => Enum.IsDefined(typeof(DifficultyLevel), level);
}

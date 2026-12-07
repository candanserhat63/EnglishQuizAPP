using QuizApp.Core.DTOs;
using QuizApp.Core.Entities;

namespace QuizApp.Services.Auth;

internal static class UserMapper
{
    public static UserProfileDto ToProfile(User u) =>
        new(u.Id, u.Username, u.Email, (int)u.PreferredLevel, u.TotalScore, u.CreatedAt);
}

using QuizApp.Core.DTOs;
using QuizApp.Core.Enums;

namespace QuizApp.Core.Interfaces;

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string password, string storedHash);
}

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default);
    Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default);
    Task LogoutAsync(Guid sessionId, CancellationToken ct = default);
    Task<UserProfileDto> GetProfileAsync(Guid userId, CancellationToken ct = default);
}

public interface ISessionService
{
    /// <summary>Returns the session owner when the raw bearer token is valid, not revoked and not expired.</summary>
    Task<SessionPrincipal?> ValidateAsync(string rawToken, CancellationToken ct = default);
}

public interface ILevelService
{
    Task<IReadOnlyList<TopicDto>> GetTopicsAsync(DifficultyLevel level, CancellationToken ct = default);
}

public interface IQuizEngine
{
    Task<StartQuizResponse> StartAsync(Guid userId, StartQuizRequest request, CancellationToken ct = default);
    Task<SubmitAnswerResponse> SubmitAnswerAsync(Guid userId, Guid attemptId, SubmitAnswerRequest request, CancellationToken ct = default);
    Task<FinishQuizResponse> FinishAsync(Guid userId, Guid attemptId, CancellationToken ct = default);
    Task<IReadOnlyList<MistakeDto>> GetMistakesAsync(Guid userId, int? level, CancellationToken ct = default);
}

public interface IStatsService
{
    Task<UserStatsDto> GetStatsAsync(Guid userId, CancellationToken ct = default);
    Task<UserProfileDto> UpdatePreferredLevelAsync(Guid userId, int level, CancellationToken ct = default);
}

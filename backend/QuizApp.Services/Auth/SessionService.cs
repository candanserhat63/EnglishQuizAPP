using Microsoft.EntityFrameworkCore;
using QuizApp.Core.DTOs;
using QuizApp.Core.Interfaces;
using QuizApp.Infrastructure.Data;
using QuizApp.Services.Security;

namespace QuizApp.Services.Auth;

public class SessionService : ISessionService
{
    private readonly QuizDbContext _db;

    public SessionService(QuizDbContext db)
    {
        _db = db;
    }

    public async Task<SessionPrincipal?> ValidateAsync(string rawToken, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(rawToken))
        {
            return null;
        }

        var hash = SessionTokenHelper.Hash(rawToken);
        var now = DateTime.UtcNow;

        return await _db.UserSessions
            .AsNoTracking()
            .Where(s => s.SessionToken == hash && !s.IsRevoked && s.ExpiresAt > now)
            .Select(s => new SessionPrincipal(s.Id, s.UserId, s.User.Username))
            .FirstOrDefaultAsync(ct);
    }
}

using Microsoft.EntityFrameworkCore;
using QuizApp.Core.Common;
using QuizApp.Core.DTOs;
using QuizApp.Core.Entities;
using QuizApp.Core.Enums;
using QuizApp.Core.Interfaces;
using QuizApp.Infrastructure.Data;
using QuizApp.Services.Security;

namespace QuizApp.Services.Auth;

public class AuthService : IAuthService
{
    public static readonly TimeSpan SessionLifetime = TimeSpan.FromDays(7);

    private readonly QuizDbContext _db;
    private readonly IPasswordHasher _hasher;

    public AuthService(QuizDbContext db, IPasswordHasher hasher)
    {
        _db = db;
        _hasher = hasher;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var username = request.Username.Trim();
        var email = request.Email.Trim().ToLowerInvariant();

        if (await _db.Users.AnyAsync(u => u.Email == email, ct))
        {
            throw AppException.BadRequest("Bu e-posta adresi zaten kayıtlı.");
        }

        if (await _db.Users.AnyAsync(u => u.Username == username, ct))
        {
            throw AppException.BadRequest("Bu kullanıcı adı zaten alınmış.");
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Username = username,
            Email = email,
            PasswordHash = _hasher.Hash(request.Password),
            PreferredLevel = DifficultyLevel.Beginner,
            TotalScore = 0,
            CreatedAt = DateTime.UtcNow
        };

        _db.Users.Add(user);
        var (token, session) = NewSession(user.Id);
        _db.UserSessions.Add(session);
        await _db.SaveChangesAsync(ct);

        return new AuthResponse(token, session.ExpiresAt, UserMapper.ToProfile(user));
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var identifier = request.EmailOrUsername.Trim();
        var emailCandidate = identifier.ToLowerInvariant();

        var user = await _db.Users.FirstOrDefaultAsync(
            u => u.Email == emailCandidate || u.Username == identifier, ct);

        if (user is null || !_hasher.Verify(request.Password, user.PasswordHash))
        {
            throw AppException.Unauthorized("E-posta / kullanıcı adı veya şifre hatalı.");
        }

        var (token, session) = NewSession(user.Id);
        _db.UserSessions.Add(session);
        await _db.SaveChangesAsync(ct);

        return new AuthResponse(token, session.ExpiresAt, UserMapper.ToProfile(user));
    }

    public async Task LogoutAsync(Guid sessionId, CancellationToken ct = default)
    {
        var session = await _db.UserSessions.FirstOrDefaultAsync(s => s.Id == sessionId, ct);
        if (session is null || session.IsRevoked)
        {
            return;
        }

        session.IsRevoked = true;
        await _db.SaveChangesAsync(ct);
    }

    public async Task<UserProfileDto> GetProfileAsync(Guid userId, CancellationToken ct = default)
    {
        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId, ct)
                   ?? throw AppException.NotFound("Kullanıcı bulunamadı.");
        return UserMapper.ToProfile(user);
    }

    private static (string RawToken, UserSession Session) NewSession(Guid userId)
    {
        var raw = SessionTokenHelper.Generate();
        var now = DateTime.UtcNow;
        var session = new UserSession
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            SessionToken = SessionTokenHelper.Hash(raw),
            CreatedAt = now,
            ExpiresAt = now.Add(SessionLifetime),
            IsRevoked = false
        };
        return (raw, session);
    }
}

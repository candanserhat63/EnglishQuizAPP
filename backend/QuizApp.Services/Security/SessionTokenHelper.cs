using System.Security.Cryptography;
using System.Text;

namespace QuizApp.Services.Security;

public static class SessionTokenHelper
{
    /// <summary>256-bit random, URL-safe token handed to the client.</summary>
    public static string Generate()
    {
        var bytes = RandomNumberGenerator.GetBytes(32);
        return Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');
    }

    /// <summary>Hash stored in UserSessions.SessionToken.</summary>
    public static string Hash(string rawToken) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(rawToken)));
}

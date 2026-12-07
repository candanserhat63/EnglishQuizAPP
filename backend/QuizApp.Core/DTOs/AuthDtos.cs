using System.ComponentModel.DataAnnotations;

namespace QuizApp.Core.DTOs;

public class RegisterRequest
{
    [Required(ErrorMessage = "Kullanıcı adı zorunludur.")]
    [StringLength(32, MinimumLength = 3, ErrorMessage = "Kullanıcı adı 3-32 karakter olmalıdır.")]
    [RegularExpression("^[a-zA-Z0-9_.]+$", ErrorMessage = "Kullanıcı adı yalnızca harf, rakam, '_' ve '.' içerebilir.")]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage = "E-posta zorunludur.")]
    [EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi girin.")]
    [StringLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Şifre zorunludur.")]
    [StringLength(100, MinimumLength = 6, ErrorMessage = "Şifre en az 6 karakter olmalıdır.")]
    public string Password { get; set; } = string.Empty;
}

public class LoginRequest
{
    [Required(ErrorMessage = "E-posta veya kullanıcı adı zorunludur.")]
    public string EmailOrUsername { get; set; } = string.Empty;

    [Required(ErrorMessage = "Şifre zorunludur.")]
    public string Password { get; set; } = string.Empty;
}

public record UserProfileDto(
    Guid Id,
    string Username,
    string Email,
    int PreferredLevel,
    int TotalScore,
    DateTime CreatedAt);

public record AuthResponse(string SessionToken, DateTime ExpiresAt, UserProfileDto User);

public record SessionPrincipal(Guid SessionId, Guid UserId, string Username);

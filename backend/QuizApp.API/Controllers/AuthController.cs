using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuizApp.Core.Common;
using QuizApp.Core.DTOs;
using QuizApp.Core.Interfaces;

namespace QuizApp.API.Controllers;

[Route("api/auth")]
public class AuthController : ApiControllerBase
{
    private readonly IAuthService _auth;

    public AuthController(IAuthService auth)
    {
        _auth = auth;
    }

    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<ActionResult<ApiResponse<AuthResponse>>> Register([FromBody] RegisterRequest request, CancellationToken ct) =>
        OkEnvelope(await _auth.RegisterAsync(request, ct), "Kayıt başarılı.");

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<ApiResponse<AuthResponse>>> Login([FromBody] LoginRequest request, CancellationToken ct) =>
        OkEnvelope(await _auth.LoginAsync(request, ct), "Giriş başarılı.");

    [Authorize]
    [HttpPost("logout")]
    public async Task<ActionResult<ApiResponse<object>>> Logout(CancellationToken ct)
    {
        await _auth.LogoutAsync(CurrentSessionId, ct);
        return OkEnvelope<object?>(null, "Çıkış yapıldı.");
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<ApiResponse<UserProfileDto>>> Me(CancellationToken ct) =>
        OkEnvelope(await _auth.GetProfileAsync(CurrentUserId, ct));
}

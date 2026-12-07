using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using QuizApp.API.Middleware;
using QuizApp.Core.Common;

namespace QuizApp.API.Controllers;

[ApiController]
[Produces("application/json")]
public abstract class ApiControllerBase : ControllerBase
{
    protected Guid CurrentUserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
                   ?? throw AppException.Unauthorized("Oturum bulunamadı."));

    protected Guid CurrentSessionId =>
        Guid.Parse(User.FindFirstValue(SessionAuthenticationHandler.SessionIdClaim)
                   ?? throw AppException.Unauthorized("Oturum bulunamadı."));

    protected OkObjectResult OkEnvelope<T>(T data, string? message = null) =>
        Ok(ApiResponse<T>.Ok(data, message));
}

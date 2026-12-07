using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuizApp.Core.Common;
using QuizApp.Core.DTOs;
using QuizApp.Core.Interfaces;

namespace QuizApp.API.Controllers;

[Authorize]
[Route("api/user")]
public class UserController : ApiControllerBase
{
    private readonly IStatsService _stats;

    public UserController(IStatsService stats)
    {
        _stats = stats;
    }

    [HttpGet("stats")]
    public async Task<ActionResult<ApiResponse<UserStatsDto>>> Stats(CancellationToken ct) =>
        OkEnvelope(await _stats.GetStatsAsync(CurrentUserId, ct));

    /// <summary>Accepts the level-up suggestion (or lets the user pick a level manually).</summary>
    [HttpPut("preferred-level")]
    public async Task<ActionResult<ApiResponse<UserProfileDto>>> UpdatePreferredLevel(
        [FromBody] UpdatePreferredLevelRequest request, CancellationToken ct) =>
        OkEnvelope(await _stats.UpdatePreferredLevelAsync(CurrentUserId, request.Level, ct), "Seviyeniz güncellendi.");
}

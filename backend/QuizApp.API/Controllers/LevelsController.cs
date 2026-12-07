using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuizApp.Core.Common;
using QuizApp.Core.DTOs;
using QuizApp.Core.Enums;
using QuizApp.Core.Interfaces;

namespace QuizApp.API.Controllers;

[Authorize]
[Route("api/levels")]
public class LevelsController : ApiControllerBase
{
    private readonly ILevelService _levels;

    public LevelsController(ILevelService levels)
    {
        _levels = levels;
    }

    [HttpGet("{level:int}/topics")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<TopicDto>>>> GetTopics(int level, CancellationToken ct)
    {
        if (!LevelInfo.IsValid(level))
        {
            throw AppException.NotFound("Seviye bulunamadı. Geçerli seviyeler: 1, 2, 3.");
        }

        return OkEnvelope(await _levels.GetTopicsAsync((DifficultyLevel)level, ct));
    }
}

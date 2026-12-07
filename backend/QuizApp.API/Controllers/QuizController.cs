using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuizApp.Core.Common;
using QuizApp.Core.DTOs;
using QuizApp.Core.Interfaces;

namespace QuizApp.API.Controllers;

[Authorize]
[Route("api/quiz")]
public class QuizController : ApiControllerBase
{
    private readonly IQuizEngine _engine;

    public QuizController(IQuizEngine engine)
    {
        _engine = engine;
    }

    [HttpPost("start")]
    public async Task<ActionResult<ApiResponse<StartQuizResponse>>> Start([FromBody] StartQuizRequest request, CancellationToken ct) =>
        OkEnvelope(await _engine.StartAsync(CurrentUserId, request, ct));

    [HttpPost("{attemptId:guid}/submit-answer")]
    public async Task<ActionResult<ApiResponse<SubmitAnswerResponse>>> SubmitAnswer(
        Guid attemptId, [FromBody] SubmitAnswerRequest request, CancellationToken ct) =>
        OkEnvelope(await _engine.SubmitAnswerAsync(CurrentUserId, attemptId, request, ct));

    [HttpPost("{attemptId:guid}/finish")]
    public async Task<ActionResult<ApiResponse<FinishQuizResponse>>> Finish(Guid attemptId, CancellationToken ct) =>
        OkEnvelope(await _engine.FinishAsync(CurrentUserId, attemptId, ct));

    /// <summary>Questions whose most recent answer was wrong. Optional ?level=1|2|3.</summary>
    [HttpGet("mistakes")]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<MistakeDto>>>> Mistakes([FromQuery] int? level, CancellationToken ct) =>
        OkEnvelope(await _engine.GetMistakesAsync(CurrentUserId, level, ct));
}

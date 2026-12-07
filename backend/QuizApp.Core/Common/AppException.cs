namespace QuizApp.Core.Common;

/// <summary>Business error that the global exception handler turns into an envelope with the given HTTP status.</summary>
public class AppException : Exception
{
    public int StatusCode { get; }

    public AppException(string message, int statusCode = 400) : base(message)
    {
        StatusCode = statusCode;
    }

    public static AppException BadRequest(string message) => new(message, 400);
    public static AppException Unauthorized(string message) => new(message, 401);
    public static AppException NotFound(string message) => new(message, 404);
}

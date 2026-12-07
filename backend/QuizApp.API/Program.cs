using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using QuizApp.API.Middleware;
using QuizApp.Core.Common;
using QuizApp.Core.Interfaces;
using QuizApp.Infrastructure.Data;
using QuizApp.Services.Auth;
using QuizApp.Services.Quiz;
using QuizApp.Services.Security;
using QuizApp.Services.Stats;

var builder = WebApplication.CreateBuilder(args);

// ── Database (SQL Server LocalDB) ──
builder.Services.AddDbContext<QuizDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// ── Business services ──
builder.Services.AddSingleton<IPasswordHasher, PasswordHasher>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ISessionService, SessionService>();
builder.Services.AddScoped<ILevelService, LevelService>();
builder.Services.AddScoped<IQuizEngine, QuizEngine>();
builder.Services.AddScoped<IStatsService, StatsService>();

// ── Controllers + validation errors in the standard envelope ──
builder.Services.AddControllers()
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory = context =>
        {
            var errors = context.ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage) ? "Geçersiz istek verisi." : e.ErrorMessage)
                .Distinct()
                .ToList();
            var message = errors.Count > 0 ? string.Join(" ", errors) : "Geçersiz istek.";
            return new BadRequestObjectResult(ApiResponse<object>.Fail(message));
        };
    });

// ── Bearer session token authentication (validated against UserSessions) ──
builder.Services
    .AddAuthentication(SessionAuthenticationHandler.SchemeName)
    .AddScheme<AuthenticationSchemeOptions, SessionAuthenticationHandler>(SessionAuthenticationHandler.SchemeName, null);
builder.Services.AddAuthorization();

// ── CORS: open for mobile clients / Expo web during development ──
builder.Services.AddCors(options =>
    options.AddPolicy("Mobile", policy => policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

// ── Swagger with Bearer support ──
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "English Quiz API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        In = ParameterLocation.Header,
        Description = "Login/Register yanıtındaki sessionToken değerini girin."
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// Migrate / create LocalDB and seed 40 questions on startup.
await DatabaseInitializer.InitializeAsync(app.Services);

app.UseMiddleware<GlobalExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("Mobile");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapGet("/", () => Results.Ok(ApiResponse<object>.Ok(new { name = "English Quiz API", status = "running" })));

app.Run();

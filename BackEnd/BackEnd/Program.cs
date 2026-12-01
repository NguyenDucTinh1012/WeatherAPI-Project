
using BackEnd.Services;


var builder = WebApplication.CreateBuilder(args);

// 1. Đăng ký Controllers
builder.Services.AddControllers();

// 2. Đăng ký OpenAPI
builder.Services.AddOpenApi();

// 3. Đăng ký HttpClient và WeatherService
builder.Services.AddHttpClient<IWeatherService, WeatherService>(client =>
{
    client.BaseAddress = new Uri(
        builder.Configuration["OpenWeather:BaseUrl"]
        ?? "https://api.openweathermap.org/data/2.5/");

    client.Timeout = TimeSpan.FromSeconds(15);
});

// 4. Cấu hình CORS cho ReactJS
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactFrontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "https://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

// 5. Cấu hình HTTP pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

// 6. Cho phép ReactJS gọi Backend
app.UseCors("ReactFrontend");

// 7. Ánh xạ Controller
app.MapControllers();

app.Run();

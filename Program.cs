using GAG.App.Components;
using GAG.App.Services;
using Radzen;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();

builder.Services.AddRadzenComponents();
builder.Services.AddRadzenCookieThemeService(options =>
{
    options.Name = "GAGTheme";
    options.Duration = TimeSpan.FromDays(365);
});

// GAG scoped services — one instance per browser-tab circuit
builder.Services.AddScoped<GraphStore>();
builder.Services.AddScoped<FileWatcherService>();

// GAG singleton / transient services
builder.Services.AddSingleton<ProjectService>();
builder.Services.AddSingleton<FileGeneratorService>();
builder.Services.AddSingleton<FolderPickerService>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
}
app.UseStatusCodePagesWithReExecute("/not-found", createScopeForStatusCodePages: true);
app.UseAntiforgery();

app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

app.Run();


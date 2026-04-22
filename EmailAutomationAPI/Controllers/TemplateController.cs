using Microsoft.AspNetCore.Mvc;
using EmailAutomationAPI.Services.Interfaces;
using EmailAutomationAPI.Models;

namespace EmailAutomationAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TemplateController : ControllerBase
{
    private readonly ITemplateService _service;

    public TemplateController(ITemplateService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        return Ok(await _service.GetAll());
    }

    [HttpPost]
    public async Task<IActionResult> Add(EmailTemplate template)
    {
        return Ok(await _service.Add(template));
    }
}
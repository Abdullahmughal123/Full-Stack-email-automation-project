using Microsoft.AspNetCore.Mvc;
using EmailAutomationAPI.Services.Interfaces;
using EmailAutomationAPI.Models;
using EmailAutomationAPI.DTOs;
using Microsoft.Extensions.Logging;

namespace EmailAutomationAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EmailController : ControllerBase
{
    private readonly IEmailService _emailService;
    private readonly ILogger<EmailController> _logger;

    public EmailController(IEmailService emailService, ILogger<EmailController> logger)
    {
        _emailService = emailService;
        _logger = logger;
    }

    
    [HttpPost("send")]
    public async Task<ActionResult<EmailSendResponse>> Send([FromBody] EmailRequest request)
    {
        if (!ModelState.IsValid)
        {
            _logger.LogWarning("Invalid email request: {@Request}", request);
            return BadRequest(ModelState);
        }

        await _emailService.SendEmailAsync(request);
        _logger.LogInformation("Email sent successfully to {Email}", request.To);

        return Ok(new EmailSendResponse
        {
            Message = "Email sent successfully",
            Recipient = request.To,
            SentAt = DateTime.UtcNow
        });
    }

    [HttpPost("schedule")]
    public async Task<ActionResult<EmailScheduleResponse>> Schedule([FromBody] EmailRequest request, [FromQuery] DateTime time)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var result = await _emailService.ScheduleEmailAsync(request, time);
        _logger.LogInformation("Email scheduled for {Time} with job ID {JobId}", time, result.JobId);

        return Ok(result);
    }

    [HttpGet("logs")]
    public async Task<ActionResult<List<EmailLog>>> Logs()
    {
        var logs = await _emailService.GetEmailLogsAsync();
        return Ok(logs);
    }

   
    [HttpPost("bulk-send")]
    public async Task<ActionResult<BulkEmailSendResponse>> SendBulk([FromBody] BulkEmailRequest request)
    {
        if (!ModelState.IsValid)
        {
            _logger.LogWarning("Invalid bulk email request: {@Request}", request);
            return BadRequest(ModelState);
        }

        await _emailService.SendBulkEmailAsync(request);
        _logger.LogInformation("Bulk email sent successfully to {Count} recipients", request.To.Count);

        return Ok(new BulkEmailSendResponse
        {
            Message = "Bulk email sent successfully",
            RecipientCount = request.To.Count,
            SendIndividually = request.SendIndividually,
            SentAt = DateTime.UtcNow
        });
    }

    [HttpGet("stats")]
    public async Task<ActionResult<EmailStatistics>> Stats()
    {
        var stats = await _emailService.GetEmailStatisticsAsync();
        return Ok(stats);
    }
}
using Microsoft.Extensions.Logging;
using EmailAutomationAPI.Models;
using EmailAutomationAPI.Data;
using EmailAutomationAPI.Services.Interfaces;
using EmailAutomationAPI.DTOs;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Net.Mail;
using Microsoft.EntityFrameworkCore;
using Hangfire;

namespace EmailAutomationAPI.Services;

public class EmailService : IEmailService
{
    private readonly string _sendGridApiKey;
    private readonly string _senderEmail;
    private readonly AppDbContext _context;
    private readonly ILogger<EmailService> _logger;

    public EmailService(AppDbContext context, ILogger<EmailService> logger)
    {
        _context = context;
        _logger = logger;
        
        // Get SendGrid API key from environment
        _sendGridApiKey = Environment.GetEnvironmentVariable("SENDGRID_API_KEY") ?? 
            throw new InvalidOperationException("SendGrid API key not configured");
        
        // Get sender email from environment
        _senderEmail = Environment.GetEnvironmentVariable("SENDER_EMAIL") ?? 
            throw new InvalidOperationException("Sender email not configured");
        
        _logger.LogInformation("Loaded sender email: {SenderEmail}", _senderEmail);
    }

    public async Task SendEmailAsync(EmailRequest request)
    {
        // Validate input
        if (string.IsNullOrWhiteSpace(request.To))
            throw new ArgumentException("Recipient email is required");
        
        if (string.IsNullOrWhiteSpace(request.Subject))
            throw new ArgumentException("Subject is required");
        
        if (string.IsNullOrWhiteSpace(request.Body))
            throw new ArgumentException("Email body is required");

        // Validate email format
        if (!IsValidEmail(request.To))
            throw new ArgumentException("Invalid email format");

        _logger.LogInformation("Attempting to send email to {Email} with subject {Subject}", request.To, request.Subject);

        var log = new EmailLog
        {
            To = request.To,
            Subject = request.Subject,
            SentAt = DateTime.UtcNow
        };

        try
        {
            var client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", $"Bearer {_sendGridApiKey}");
            
            // Use verified sender email from SendGrid dashboard
            var emailData = new
            {
                from = new { email = _senderEmail, name = "Email Automation System" },
                personalizations = new[]
                {
                    new
                    {
                        to = new[] { new { email = request.To } },
                        subject = request.Subject
                    }
                },
                content = new[]
                {
                    new
                    {
                        type = "text/html",
                        value = request.Body
                    }
                }
            };

            var json = System.Text.Json.JsonSerializer.Serialize(emailData);
            _logger.LogInformation("SendGrid JSON payload: {Json}", json);
            var content = new StringContent(json, Encoding.UTF8, "application/json");
            
            var response = await client.PostAsync("https://api.sendgrid.com/v3/mail/send", content);
            
            if (response.IsSuccessStatusCode)
            {
                log.Status = "Sent";
                _logger.LogInformation("Email successfully sent via SendGrid to {Email}", request.To);
            }
            else
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                log.Status = "Failed";
                _logger.LogError("SendGrid API error: {Error}", errorContent);
                throw new InvalidOperationException($"Failed to send email via SendGrid: {errorContent}");
            }
        }
        catch (Exception ex)
        {
            log.Status = "Failed";
            _logger.LogError(ex, "Failed to send email to {Email}", request.To);
            throw new InvalidOperationException($"Failed to send email: {ex.Message}", ex);
        }
        finally
        {
            _context.EmailLogs.Add(log);
            await _context.SaveChangesAsync();
        }
    }

    public async Task SendBulkEmailAsync(BulkEmailRequest request)
    {
        if (request.To == null || !request.To.Any())
            throw new ArgumentException("At least one recipient email is required");

        // Validate all email addresses
        var invalidEmails = request.To.Where(email => !IsValidEmail(email)).ToList();
        if (invalidEmails.Any())
            throw new ArgumentException($"Invalid email formats: {string.Join(", ", invalidEmails)}");

        _logger.LogInformation("Starting bulk email to {Count} recipients", request.To.Count);

        if (request.SendIndividually)
        {
            // Send separate emails to each recipient sequentially to avoid DbContext concurrency issues
            foreach (var email in request.To)
            {
                var individualRequest = new EmailRequest
                {
                    To = email,
                    Subject = request.Subject,
                    Body = request.Body
                };
                await SendEmailAsync(individualRequest);
            }
        }
        else
        {
            // Send single email with multiple recipients using SendGrid
            var client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", $"Bearer {_sendGridApiKey}");
            
            // Use verified sender email from SendGrid dashboard
            var emailData = new
            {
                from = new { email = _senderEmail, name = "Email Automation System" },
                personalizations = new[]
                {
                    new
                    {
                        to = request.To.Select(email => new { email }).ToArray(),
                        subject = request.Subject
                    }
                },
                content = new[]
                {
                    new
                    {
                        type = "text/html",
                        value = request.Body
                    }
                }
            };

            // Log for each recipient
            var logs = request.To.Select(recipient => new EmailLog
            {
                To = recipient,
                Subject = request.Subject,
                SentAt = DateTime.UtcNow
            }).ToList();

            try
            {
                var json = System.Text.Json.JsonSerializer.Serialize(emailData);
                _logger.LogInformation("SendGrid bulk email JSON payload: {Json}", json);
                var content = new StringContent(json, Encoding.UTF8, "application/json");
                
                var response = await client.PostAsync("https://api.sendgrid.com/v3/mail/send", content);
                
                if (response.IsSuccessStatusCode)
                {
                    foreach (var log in logs)
                    {
                        log.Status = "Sent";
                    }
                    _logger.LogInformation("Bulk email sent successfully to {Count} recipients", request.To.Count);
                }
                else
                {
                    var errorContent = await response.Content.ReadAsStringAsync();
                    foreach (var log in logs)
                    {
                        log.Status = "Failed";
                    }
                    _logger.LogError("SendGrid API error: {Error}", errorContent);
                    throw new InvalidOperationException($"Failed to send bulk email via SendGrid: {errorContent}");
                }
            }
            catch (Exception ex)
            {
                foreach (var log in logs)
                {
                    log.Status = "Failed";
                }
                _logger.LogError(ex, "Failed to send bulk email");
                throw new InvalidOperationException($"Failed to send bulk email: {ex.Message}", ex);
            }
        }
    }

    public async Task<EmailScheduleResponse> ScheduleEmailAsync(EmailRequest request, DateTime scheduledTime)
    {
        if (string.IsNullOrWhiteSpace(request.To))
            throw new ArgumentException("Recipient email is required");
        
        if (string.IsNullOrWhiteSpace(request.Subject))
            throw new ArgumentException("Subject is required");
        
        if (string.IsNullOrWhiteSpace(request.Body))
            throw new ArgumentException("Email body is required");

        if (!IsValidEmail(request.To))
            throw new ArgumentException("Invalid email format");

        if (scheduledTime <= DateTime.UtcNow)
            throw new ArgumentException("Schedule time must be in the future");

        _logger.LogInformation("Scheduling email for {Time} to {Email}", scheduledTime, request.To);

        try
        {
            var jobId = BackgroundJob.Schedule<IEmailService>(
                service => service.SendEmailAsync(request),
                scheduledTime - DateTime.UtcNow
            );

            _logger.LogInformation("Email scheduled for {Time} with job ID {JobId}", scheduledTime, jobId);

            return new EmailScheduleResponse
            {
                Message = "Email scheduled successfully",
                ScheduledTime = scheduledTime,
                JobId = jobId
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error scheduling email for {Time}", scheduledTime);
            throw new InvalidOperationException("Failed to schedule email", ex);
        }
    }

    public async Task<List<EmailLog>> GetEmailLogsAsync()
    {
        try
        {
            return await _context.EmailLogs
                .OrderByDescending(l => l.SentAt)
                .ToListAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving email logs");
            throw new InvalidOperationException("Failed to retrieve logs", ex);
        }
    }

    public async Task<EmailStatistics> GetEmailStatisticsAsync()
    {
        try
        {
            var total = await _context.EmailLogs.CountAsync();
            var sent = await _context.EmailLogs.CountAsync(x => x.Status == "Sent");
            var failed = await _context.EmailLogs.CountAsync(x => x.Status == "Failed");
            
            return new EmailStatistics
            {
                Total = total,
                Sent = sent,
                Failed = failed,
                SuccessRate = total > 0 ? Math.Round((double)sent / total * 100, 2) : 0
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving email statistics");
            throw new InvalidOperationException("Failed to retrieve statistics", ex);
        }
    }

    private static bool IsValidEmail(string email)
    {
        try
        {
            var addr = new System.Net.Mail.MailAddress(email);
            return addr.Address == email;
        }
        catch
        {
            return false;
        }
    }
}
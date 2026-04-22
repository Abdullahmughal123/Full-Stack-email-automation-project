using EmailAutomationAPI.Models;
using EmailAutomationAPI.DTOs;

namespace EmailAutomationAPI.Services.Interfaces;

public interface IEmailService
{
    Task SendEmailAsync(EmailRequest request);
    Task SendBulkEmailAsync(BulkEmailRequest request);
    Task<EmailScheduleResponse> ScheduleEmailAsync(EmailRequest request, DateTime scheduledTime);
    Task<List<EmailLog>> GetEmailLogsAsync();
    Task<EmailStatistics> GetEmailStatisticsAsync();
}

public class EmailStatistics
{
    public int Total { get; set; }
    public int Sent { get; set; }
    public int Failed { get; set; }
    public double SuccessRate { get; set; }
}
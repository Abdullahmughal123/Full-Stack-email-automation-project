namespace EmailAutomationAPI.DTOs;
public class EmailSendResponse
{
    public string Message { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public DateTime SentAt { get; set; }
}
public class EmailScheduleResponse
{
    public string Message { get; set; } = string.Empty;
    public DateTime ScheduledTime { get; set; }
    public string JobId { get; set; } = string.Empty;
}

public class BulkEmailSendResponse
{
    public string Message { get; set; } = string.Empty;
    public int RecipientCount { get; set; }
    public bool SendIndividually { get; set; }
    public DateTime SentAt { get; set; }
}

public class ErrorResponse
{
    public string Error { get; set; } = string.Empty;
    public string? Details { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

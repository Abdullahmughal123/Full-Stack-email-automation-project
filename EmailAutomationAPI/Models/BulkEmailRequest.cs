using System.ComponentModel.DataAnnotations;

namespace EmailAutomationAPI.Models;

public class BulkEmailRequest
{
    [Required(ErrorMessage = "Recipient emails are required")]
    public List<string> To { get; set; } = new List<string>();

    [Required(ErrorMessage = "Subject is required")]
    [StringLength(200, ErrorMessage = "Subject cannot exceed 200 characters")]
    public string Subject { get; set; }

    [Required(ErrorMessage = "Email body is required")]
    public string Body { get; set; }

    public bool SendIndividually { get; set; } = true; // true = separate emails, false = single email with multiple recipients
}

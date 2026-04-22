using System.ComponentModel.DataAnnotations;

namespace EmailAutomationAPI.Models;

public class EmailRequest
{
    [Required(ErrorMessage = "Recipient email is required")]
    [EmailAddress(ErrorMessage = "Invalid email format")]
    public string To { get; set; }

    [Required(ErrorMessage = "Subject is required")]
    [StringLength(200, ErrorMessage = "Subject cannot exceed 200 characters")]
    public string Subject { get; set; }

    [Required(ErrorMessage = "Email body is required")]
    public string Body { get; set; }
}
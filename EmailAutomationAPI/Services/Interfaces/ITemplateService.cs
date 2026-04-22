using EmailAutomationAPI.Models;

namespace EmailAutomationAPI.Services.Interfaces;

public interface ITemplateService
{
    Task<List<EmailTemplate>> GetAll();
    Task<EmailTemplate> Add(EmailTemplate template);
}
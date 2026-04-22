using EmailAutomationAPI.Models;
using EmailAutomationAPI.Data;
using EmailAutomationAPI.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace EmailAutomationAPI.Services;

public class TemplateService : ITemplateService
{
    private readonly AppDbContext _context;

    public TemplateService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<EmailTemplate>> GetAll()
    {
        return await _context.EmailTemplates.ToListAsync();
    }

    public async Task<EmailTemplate> Add(EmailTemplate template)
    {
        _context.EmailTemplates.Add(template);
        await _context.SaveChangesAsync();
        return template;
    }
}
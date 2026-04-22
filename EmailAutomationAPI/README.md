# Email Automation API

A secure .NET Web API for sending emails via Google SMTP with scheduling and bulk email capabilities.

## 🔒 Security Features Fixed

- **Credentials moved to environment variables** - No hardcoded passwords in config
- **Input validation** - Comprehensive validation for all email requests
- **Error handling** - Proper logging and error responses
- **HTTPS only** - Secure communication with frontend

## 🚀 Features

- **Single Email Sending** - Send individual emails with HTML content
- **Bulk Email Sending** - Send to multiple recipients (individual or grouped)
- **Email Scheduling** - Schedule emails for future delivery using Hangfire
- **Rich Text Support** - Full HTML email content support
- **Comprehensive Logging** - Track all email activities
- **Statistics Dashboard** - View success rates and email metrics

## 📋 Prerequisites

- .NET 7.0 or later
- SQL Server or SQL Server Express
- Google Account with App Password enabled
- Node.js 16+ (for frontend)

## ⚙️ Setup Instructions

### 1. Backend Setup

1. **Clone and navigate to backend:**
   ```bash
   cd EmailAutomationAPI
   ```

2. **Configure environment variables:**
   ```bash
   # Copy the example file
   copy .env.example .env
   
   # Edit .env with your credentials
   notepad .env
   ```

3. **Update .env with your credentials:**
   ```env
   EMAIL_ADDRESS=your-email@gmail.com
   EMAIL_APP_PASSWORD=your-app-password-here
   DEFAULT_CONNECTION=Server=.;Database=EmailAutomationDB;Trusted_Connection=True;TrustServerCertificate=True;
   ```

4. **Install dependencies and run:**
   ```bash
   dotnet restore
   dotnet build
   dotnet run
   ```

### 2. Google SMTP Setup

1. **Enable 2-Step Verification** on your Google Account
2. **Generate App Password:**
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Use this password in your .env file

### 3. Database Setup

The API will automatically create the database and tables on first run using Entity Framework migrations.

## 🌐 API Endpoints

### Email Operations
- `POST /api/email/send` - Send single email
- `POST /api/email/bulk-send` - Send bulk emails
- `POST /api/email/schedule?time={datetime}` - Schedule email

### Data & Analytics
- `GET /api/email/logs` - Get email logs
- `GET /api/email/stats` - Get email statistics

### Request Examples

**Send Single Email:**
```json
POST /api/email/send
{
  "to": "recipient@example.com",
  "subject": "Test Email",
  "body": "<h1>Hello World</h1><p>This is a test email.</p>"
}
```

**Send Bulk Email:**
```json
POST /api/email/bulk-send
{
  "to": ["user1@example.com", "user2@example.com"],
  "subject": "Newsletter",
  "body": "<h1>Monthly Newsletter</h1>",
  "sendIndividually": true
}
```

## 🔧 Frontend Setup

Navigate to the frontend directory and follow the instructions in the separate README.

## 📊 Hangfire Dashboard

Access the Hangfire dashboard at: `https://localhost:7208/hangfire`

## 🚨 Important Security Notes

1. **Never commit .env files** to version control
2. **Use HTTPS in production** environments
3. **Regularly rotate app passwords** for security
4. **Monitor email logs** for suspicious activity

## 🛠️ Development

### Running Tests
```bash
dotnet test
```

### Viewing Logs
Check the console output or configure logging providers in `Program.cs`.

## 📝 Project Structure

```
EmailAutomationAPI/
├── Controllers/          # API controllers
├── Data/               # DbContext and migrations
├── Models/             # Request/response models
├── Services/           # Business logic
├── EmailSettings/      # Configuration classes
├── Properties/         # Launch settings
├── .env.example        # Environment template
└── Program.cs         # Application entry point
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

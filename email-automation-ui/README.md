# Email Automation UI

A modern React frontend for Email Automation System with rich text editing, bulk email capabilities, and comprehensive error handling.

## ✨ Features

- **Rich Text Editor** - React Quill integration for HTML email composition
- **Single Email Sending** - Send individual emails with validation
- **Bulk Email Sending** - Send to multiple recipients with privacy options
- **Email Scheduling** - Schedule emails for future delivery
- **Real-time Validation** - Client-side form validation with error messages
- **Responsive Design** - Mobile-friendly interface
- **Toast Notifications** - User-friendly success/error messages
- **Loading States** - Visual feedback during operations

## 🔧 What Was Fixed

### Critical Issues Resolved:
1. **Missing React Quill Dependency** - Installed and properly configured
2. **API Integration Issues** - Fixed base URL and added proper error handling
3. **Form Validation** - Added comprehensive client-side validation
4. **Error Handling** - Improved error messages and user feedback
5. **UI/UX Issues** - Enhanced styling and user experience

### Security Improvements:
- Input sanitization and validation
- Proper error message handling
- Secure API communication

## 📋 Prerequisites

- Node.js 16+ 
- npm or yarn
- Backend API running on `https://localhost:7208`

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
npm install
# If react-quill compatibility issues occur:
npm install react-quill --legacy-peer-deps
```

### 2. Configure API Connection
The frontend is configured to connect to backend at `https://localhost:7208/api`. 
Update this in `src/services/api.js` if your backend runs on a different port.

### 3. Start Development Server
```bash
npm start
```

The application will open at `http://localhost:3000`

## 🌐 Application Structure

### Navigation
- **Dashboard** - Overview of email statistics
- **Send Email** - Compose and send individual emails
- **Bulk Email** - Send emails to multiple recipients
- **Logs** - View email sending history

### Components

#### EmailForm Component
- Rich text editor using React Quill
- Template selection (if templates are available)
- Real-time validation
- Scheduling functionality

#### BulkEmailForm Component
- Multi-recipient email composition
- Individual vs grouped sending options
- Email validation for all recipients
- Bulk email statistics

#### API Integration
- Axios-based HTTP client with interceptors
- Automatic error handling and user-friendly messages
- Request/response logging
- Timeout handling

## 📝 Usage Examples

### Sending a Single Email
1. Navigate to "Send Email"
2. Fill in recipient email, subject, and message
3. Use rich text editor for HTML content
4. Click "Send Email" or schedule for later

### Sending Bulk Email
1. Navigate to "Bulk Email"
2. Enter multiple emails separated by commas
3. Choose between individual or grouped sending
4. Compose your message
5. Send to all recipients

## 🔍 Error Handling

The application includes comprehensive error handling:

- **Validation Errors** - Real-time form validation with specific error messages
- **Network Errors** - Automatic retry and user-friendly messages
- **Server Errors** - Clear error messages from API responses
- **Timeout Errors** - Handling of slow or failed requests

## 🎨 Styling

The application uses inline styles for simplicity, but can be easily extended with:
- CSS Modules
- Styled Components
- Material-UI or other component libraries
- Tailwind CSS

## 🛠️ Development

### Building for Production
```bash
npm run build
```

### Running Tests
```bash
npm test
```

### Code Quality
The project includes ESLint configuration for code quality and consistency.

## 🔗 API Integration

The frontend communicates with backend API through the following services:

- `emailService.js` - Email sending operations
- `templateService.js` - Email template management
- `api.js` - HTTP client configuration

### API Endpoints Used
- `POST /email/send` - Send single email
- `POST /email/bulk-send` - Send bulk emails
- `POST /email/schedule` - Schedule email
- `GET /email/logs` - Get email logs
- `GET /email/stats` - Get statistics

## 🚨 Important Notes

1. **HTTPS Required** - Backend must use HTTPS for secure communication
2. **CORS Configuration** - Backend must allow frontend origin
3. **Environment Variables** - Backend credentials should be properly secured
4. **Browser Compatibility** - Modern browsers recommended for rich text editor

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

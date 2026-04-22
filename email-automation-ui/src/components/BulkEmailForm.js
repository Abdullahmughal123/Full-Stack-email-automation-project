import { useState } from "react";
import { sendBulkEmail } from "../services/emailService";
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

export default function BulkEmailForm() {
  const [form, setForm] = useState({
    to: "",
    subject: "",
    body: "",
    sendIndividually: true,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.to.trim()) {
      newErrors.to = "Recipient emails are required";
    } else {
      // Validate each email
      const emails = form.to.split(',').map(email => email.trim());
      const invalidEmails = emails.filter(email => {
        return email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      });
      
      if (invalidEmails.length > 0) {
        newErrors.to = `Invalid email formats: ${invalidEmails.join(", ")}`;
      }
    }
    
    if (!form.subject.trim()) {
      newErrors.subject = "Subject is required";
    }
    
    if (!form.body.trim()) {
      newErrors.body = "Email body is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ 
      ...form, 
      [name]: type === 'checkbox' ? checked : value 
    });
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const handleBodyChange = (value) => {
    setForm({ ...form, body: value });
    if (errors.body) {
      setErrors({ ...errors, body: "" });
    }
  };

  const handleSend = async () => {
    if (!validateForm()) {
      toast.error("Please fix the validation errors");
      return;
    }

    // Parse and clean email list
    const emails = form.to.split(',')
      .map(email => email.trim())
      .filter(email => email.length > 0);

    const bulkRequest = {
      to: emails,
      subject: form.subject,
      body: form.body,
      sendIndividually: form.sendIndividually,
    };

    setLoading(true);
    try {
      await sendBulkEmail(bulkRequest);
      toast.success(`Bulk email sent successfully to ${emails.length} recipients!`);
      // Reset form after successful send
      setForm({ to: "", subject: "", body: "", sendIndividually: true });
    } catch (error) {
      const errorMessage = error.userMessage || error.response?.data?.error || "Failed to send bulk email";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "700px", margin: "auto", padding: "20px" }}>
      <h2>Send Bulk Email</h2>

      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
          Recipients: <span style={{ color: "red" }}>*</span>
          <span style={{ fontSize: "12px", color: "#666", marginLeft: "10px" }}>
            (Enter multiple emails separated by commas)
          </span>
        </label>
        <textarea
          name="to"
          placeholder="email1@example.com, email2@example.com, email3@example.com"
          value={form.to}
          onChange={handleChange}
          rows={3}
          style={{ 
            width: "100%", 
            padding: "8px", 
            border: errors.to ? "1px solid red" : "1px solid #ddd",
            borderRadius: "4px",
            fontFamily: "monospace"
          }}
        />
        {errors.to && <div style={{ color: "red", fontSize: "12px", marginTop: "5px" }}>{errors.to}</div>}
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
          Subject: <span style={{ color: "red" }}>*</span>
        </label>
        <input
          name="subject"
          placeholder="Enter email subject"
          value={form.subject}
          onChange={handleChange}
          style={{ 
            width: "100%", 
            padding: "8px",
            border: errors.subject ? "1px solid red" : "1px solid #ddd",
            borderRadius: "4px"
          }}
        />
        {errors.subject && <div style={{ color: "red", fontSize: "12px", marginTop: "5px" }}>{errors.subject}</div>}
      </div>

      <div style={{ marginBottom: "50px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
          Message: <span style={{ color: "red" }}>*</span>
        </label>
        <div style={{ border: errors.body ? "1px solid red" : "1px solid #ddd", borderRadius: "4px" }}>
          <ReactQuill
            value={form.body}
            onChange={handleBodyChange}
            theme="snow"
            style={{ height: "200px" }}
            placeholder="Compose your email message..."
          />
        </div>
        {errors.body && <div style={{ color: "red", fontSize: "12px", marginTop: "5px" }}>{errors.body}</div>}
      </div>

      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <input
            type="checkbox"
            name="sendIndividually"
            checked={form.sendIndividually}
            onChange={handleChange}
            style={{ width: "auto" }}
          />
          <span>Send individual emails to each recipient</span>
        </label>
        <div style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
          {form.sendIndividually 
            ? "Each recipient will receive a separate email (recommended for privacy)"
            : "All recipients will be visible to each other in the same email"}
        </div>
      </div>

      <button 
        onClick={handleSend} 
        disabled={loading}
        style={{
          padding: "12px 24px",
          backgroundColor: loading ? "#ccc" : "#ff071f",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: loading ? "not-allowed" : "pointer",
          fontSize: "16px"
        }}
      >
        {loading ? "Sending..." : "Send Bulk Email"}
      </button>
    </div>
  );
}

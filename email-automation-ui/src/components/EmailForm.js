import { useEffect, useState } from "react";
import { sendEmail, scheduleEmail } from "../services/emailService";
import { getTemplates } from "../services/templateService";
import { toast } from "react-toastify";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

export default function EmailForm() {
  const [form, setForm] = useState({
    to: "",
    subject: "",
    body: "",
  });

  const [errors, setErrors] = useState({});
  const [templates, setTemplates] = useState([]);
  const [scheduleTime, setScheduleTime] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTemplates();
    
    // Check for template in URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const templateParam = urlParams.get('template');
    
    if (templateParam) {
      try {
        const template = JSON.parse(decodeURIComponent(templateParam));
        setForm({
          to: "",
          subject: template.subject || "",
          body: template.body || ""
        });
        // Clear errors when template is applied
        setErrors({ subject: "", body: "" });
      } catch (error) {
        console.error("Failed to parse template from URL:", error);
      }
    }
  }, []);

  const loadTemplates = async () => {
    try {
      const res = await getTemplates();
      setTemplates(res.data || []);
    } catch (error) {
      console.error("Failed to load templates:", error);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.to.trim()) {
      newErrors.to = "Recipient email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.to)) {
      newErrors.to = "Invalid email format";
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

  const handleTemplateChange = (id) => {
    const temp = templates.find(t => t.id === id);
    if (temp) {
      setForm({
        ...form,
        subject: temp.subject,
        body: temp.body
      });
      // Clear errors when template is applied
      setErrors({ ...errors, subject: "", body: "" });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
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

    setLoading(true);
    try {
      await sendEmail(form);
      toast.success("Email sent successfully!");
      // Reset form after successful send
      setForm({ to: "", subject: "", body: "" });
    } catch (error) {
      const errorMessage = error.userMessage || error.response?.data?.error || "Failed to send email";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    if (!validateForm()) {
      toast.error("Please fix the validation errors");
      return;
    }

    if (!scheduleTime) {
      toast.error("Please select a schedule time");
      return;
    }

    const scheduledDateTime = new Date(scheduleTime);
    if (scheduledDateTime <= new Date()) {
      toast.error("Schedule time must be in the future");
      return;
    }

    setLoading(true);
    try {
      await scheduleEmail(form, scheduleTime);
      toast.success(`Email scheduled for ${scheduledDateTime.toLocaleString()}!`);
      // Reset form after successful scheduling
      setForm({ to: "", subject: "", body: "" });
      setScheduleTime("");
    } catch (error) {
      const errorMessage = error.userMessage || error.response?.data?.error || "Failed to schedule email";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "700px", margin: "auto", padding: "20px" }}>
      <h2>Send Email</h2>

      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
          Email Template:
        </label>
        <select 
          onChange={(e) => handleTemplateChange(e.target.value)}
          style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
        >
          <option value="">Select Template</option>
          {templates.map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
          To: <span style={{ color: "red" }}>*</span>
        </label>
        <input
          type="email"
          name="to"
          placeholder="recipient@example.com"
          value={form.to}
          onChange={handleChange}
          style={{ 
            width: "100%", 
            padding: "8px", 
            border: errors.to ? "1px solid red" : "1px solid #ddd",
            borderRadius: "4px"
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

      <div style={{ display: "flex", gap: "10px", marginBottom: "30px" }}>
        <button 
          onClick={handleSend} 
          disabled={loading}
          style={{
            padding: "10px 20px",
            backgroundColor: loading ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Sending..." : "Send Email"}
        </button>

        <button 
          onClick={handleSchedule} 
          disabled={loading}
          style={{
            padding: "10px 20px",
            backgroundColor: loading ? "#ccc" : "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Scheduling..." : "Schedule Email"}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
        <label style={{ fontWeight: "bold" }}>Schedule for:</label>
        <input
          type="datetime-local"
          value={scheduleTime}
          onChange={(e) => setScheduleTime(e.target.value)}
          min={new Date().toISOString().slice(0, 16)}
          style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
        />
      </div>
    </div>
  );
}
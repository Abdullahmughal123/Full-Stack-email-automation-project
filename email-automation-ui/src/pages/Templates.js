import { useEffect, useState } from "react";
import { getTemplates, addTemplate } from "../services/templateService";
import { toast } from "react-toastify";

export default function Templates() {
  const [templates, setTemplates] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    subject: "",
    body: ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const res = await getTemplates();
      setTemplates(res.data || []);
    } catch (error) {
      console.error("Failed to load templates:", error);
      toast.error("Failed to load templates");
    }
  };

  const handleAddTemplate = async () => {
    if (!newTemplate.name.trim() || !newTemplate.subject.trim() || !newTemplate.body.trim()) {
      toast.error("All template fields are required");
      return;
    }

    setLoading(true);
    try {
      await addTemplate(newTemplate);
      toast.success("Template added successfully!");
      setNewTemplate({ name: "", subject: "", body: "" });
      setShowForm(false);
      loadTemplates(); // Reload templates
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || "Failed to add template";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleUseTemplate = (template) => {
    // Navigate to send email page with template data
    window.location.href = `/send?template=${encodeURIComponent(JSON.stringify(template))}`;
  };

  return (
    <div style={{ maxWidth: "1000px", margin: "auto", padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2>Email Templates</h2>
        <button 
          onClick={() => setShowForm(true)}
          style={{
            padding: "10px 20px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Add Template
        </button>
      </div>

      {showForm && (
        <div style={{ 
          border: "1px solid #ddd", 
          borderRadius: "8px", 
          padding: "20px", 
          marginBottom: "20px",
          backgroundColor: "#f9f9f9"
        }}>
          <h3 style={{ marginTop: "0" }}>Add New Template</h3>
          
          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              Template Name: <span style={{ color: "red" }}>*</span>
            </label>
            <input
              type="text"
              value={newTemplate.name}
              onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
              placeholder="Enter template name"
              style={{ 
                width: "100%", 
                padding: "8px", 
                border: "1px solid #ddd",
                borderRadius: "4px"
              }}
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              Subject: <span style={{ color: "red" }}>*</span>
            </label>
            <input
              type="text"
              value={newTemplate.subject}
              onChange={(e) => setNewTemplate({ ...newTemplate, subject: e.target.value })}
              placeholder="Enter default subject"
              style={{ 
                width: "100%", 
                padding: "8px", 
                border: "1px solid #ddd",
                borderRadius: "4px"
              }}
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              Email Body: <span style={{ color: "red" }}>*</span>
            </label>
            <textarea
              value={newTemplate.body}
              onChange={(e) => setNewTemplate({ ...newTemplate, body: e.target.value })}
              placeholder="Enter email body (HTML supported)"
              rows={6}
              style={{ 
                width: "100%", 
                padding: "8px", 
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontFamily: "monospace"
              }}
            />
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button 
              onClick={handleAddTemplate}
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
              {loading ? "Adding..." : "Add Template"}
            </button>
            <button 
              onClick={() => setShowForm(false)}
              style={{
                padding: "10px 20px",
                backgroundColor: "#6c757d",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {templates.length === 0 ? (
        <div style={{ 
          textAlign: "center", 
          padding: "40px", 
          color: "#666",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px"
        }}>
          <p>No templates found. Create your first template to get started!</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "15px" }}>
          {templates.map((template) => (
            <div 
              key={template.id}
              style={{ 
                border: "1px solid #ddd", 
                borderRadius: "8px", 
                padding: "20px",
                backgroundColor: "white",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                <h3 style={{ margin: "0", color: "#007bff" }}>{template.name}</h3>
                <button 
                  onClick={() => handleUseTemplate(template)}
                  style={{
                    padding: "6px 12px",
                    backgroundColor: "#007bff",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "12px"
                  }}
                >
                  Use Template
                </button>
              </div>
              
              <div style={{ marginBottom: "10px" }}>
                <strong>Subject:</strong> {template.subject}
              </div>
              
              <div style={{ marginBottom: "15px" }}>
                <strong>Body:</strong>
                <div 
                  style={{ 
                    marginTop: "5px",
                    padding: "10px",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "4px",
                    fontSize: "14px",
                    maxHeight: "100px",
                    overflow: "auto"
                  }}
                  dangerouslySetInnerHTML={{ __html: template.body.length > 200 ? template.body.substring(0, 200) + "..." : template.body }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
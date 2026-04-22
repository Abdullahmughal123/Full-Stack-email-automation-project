import { useEffect, useState } from "react";
import { getLogs } from "../services/emailService";

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: "",
    search: ""
  });

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const res = await getLogs();
      setLogs(res.data || []);
    } catch (error) {
      console.error("Failed to load logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesStatus = !filter.status || log.status.toLowerCase().includes(filter.status.toLowerCase());
    const matchesSearch = !filter.search || 
      log.to.toLowerCase().includes(filter.search.toLowerCase()) ||
      log.subject.toLowerCase().includes(filter.search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "sent":
        return "#28a745";
      case "failed":
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div style={{ maxWidth: "1200px", margin: "auto", padding: "20px" }}>
      <h2>Email Logs</h2>

      {/* Filters */}
      <div style={{ 
        display: "flex", 
        gap: "15px", 
        marginBottom: "20px",
        padding: "15px",
        backgroundColor: "#f8f9fa",
        borderRadius: "8px"
      }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Status:
          </label>
          <select
            value={filter.status}
            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
            style={{ 
              width: "100%", 
              padding: "8px", 
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          >
            <option value="">All Status</option>
            <option value="sent">Sent</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div style={{ flex: 2 }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Search:
          </label>
          <input
            type="text"
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            placeholder="Search by recipient or subject..."
            style={{ 
              width: "100%", 
              padding: "8px", 
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button 
            onClick={loadLogs}
            style={{
              padding: "8px 16px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Logs Table */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p>Loading logs...</p>
        </div>
      ) : filteredLogs.length === 0 ? (
        <div style={{ 
          textAlign: "center", 
          padding: "40px", 
          color: "#666",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px"
        }}>
          <p>No logs found matching your criteria.</p>
        </div>
      ) : (
        <div style={{ 
          border: "1px solid #ddd", 
          borderRadius: "8px", 
          overflow: "hidden"
        }}>
          {/* Table Header */}
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "2fr 3fr 1fr 2fr", 
            backgroundColor: "#f8f9fa",
            padding: "12px",
            fontWeight: "bold",
            borderBottom: "1px solid #ddd"
          }}>
            <div>Recipient</div>
            <div>Subject</div>
            <div>Status</div>
            <div>Sent At</div>
          </div>

          {/* Table Rows */}
          {filteredLogs.map((log, index) => (
            <div 
              key={log.id || index}
              style={{ 
                display: "grid", 
                gridTemplateColumns: "2fr 3fr 1fr 2fr", 
                padding: "12px",
                borderBottom: index < filteredLogs.length - 1 ? "1px solid #eee" : "none",
                backgroundColor: index % 2 === 0 ? "#ffffff" : "#f8f9fa"
              }}
            >
              <div style={{ 
                wordBreak: "break-word",
                fontSize: "14px"
              }}>
                {log.to}
              </div>
              <div style={{ 
                wordBreak: "break-word",
                fontSize: "14px"
              }}>
                {log.subject.length > 50 ? log.subject.substring(0, 50) + "..." : log.subject}
              </div>
              <div>
                <span style={{ 
                  padding: "4px 8px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  backgroundColor: getStatusColor(log.status),
                  color: "white"
                }}>
                  {log.status.toUpperCase()}
                </span>
              </div>
              <div style={{ 
                fontSize: "12px",
                color: "#666"
              }}>
                {formatDate(log.sentAt)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {!loading && logs.length > 0 && (
        <div style={{ 
          marginTop: "20px", 
          padding: "15px",
          backgroundColor: "#e9ecef",
          borderRadius: "8px"
        }}>
          <div style={{ display: "flex", justifyContent: "space-around", textAlign: "center" }}>
            <div>
              <strong>Total Emails:</strong> {logs.length}
            </div>
            <div>
              <strong>Sent:</strong> {logs.filter(l => l.status.toLowerCase() === 'sent').length}
            </div>
            <div>
              <strong>Failed:</strong> {logs.filter(l => l.status.toLowerCase() === 'failed').length}
            </div>
            <div>
              <strong>Success Rate:</strong> {logs.length > 0 ? Math.round((logs.filter(l => l.status.toLowerCase() === 'sent').length / logs.length) * 100) : 0}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
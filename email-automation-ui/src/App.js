import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import SendEmail from "./components/EmailForm";
import BulkEmailForm from "./components/BulkEmailForm";
import Templates from "./pages/Templates";
import Logs from "./pages/Logs";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "react-quill/dist/quill.snow.css";

function App() {
  return (
    <BrowserRouter>
      <nav style={{ padding: "10px", backgroundColor: "#f8f9fa", marginBottom: "20px" }}>
        <Link to="/" style={{ marginRight: "15px", textDecoration: "none", color: "#007bff" }}>Dashboard</Link>
        <Link to="/send" style={{ marginRight: "15px", textDecoration: "none", color: "#007bff" }}>Send Email</Link>
        <Link to="/bulk" style={{ marginRight: "15px", textDecoration: "none", color: "#dc3545" }}>Bulk Email</Link>
        <Link to="/templates" style={{ marginRight: "15px", textDecoration: "none", color: "#28a745" }}>Templates</Link>
        <Link to="/logs" style={{ textDecoration: "none", color: "#007bff" }}>Logs</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/send" element={<SendEmail />} />
        <Route path="/bulk" element={<BulkEmailForm />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/logs" element={<Logs />} />
      </Routes>

      <ToastContainer />
    </BrowserRouter>
  );
}

export default App;
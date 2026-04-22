import { useEffect, useState } from "react";
import { getStats } from "../services/emailService";

export default function Dashboard() {
  const [stats, setStats] = useState({});

  useEffect(() => {
    getStats().then(res => setStats(res.data));
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Total: {stats.total}</p>
      <p>Sent: {stats.sent}</p>
      <p>Failed: {stats.failed}</p>
    </div>
  );
}
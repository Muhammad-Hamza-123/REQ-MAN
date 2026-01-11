import React, { useState, useEffect } from "react";
import "./ManagerDashboard.css";

const ManagerDashboard = () => {
  const [pendingRequests, setPendingRequests] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3001/pending-requests")
      .then((res) => res.json())
      .then((data) => setPendingRequests(data))
      .catch((err) => console.error("Error fetching requests:", err));
  }, []);

  const updateRequestStatus = (requestId, status) => {
    fetch("http://localhost:3001/update-request-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId, status }),
    })
      .then((res) => res.json())
      .then(() => {
        setPendingRequests((prevRequests) =>
          prevRequests.filter((req) => req.id !== requestId)
        );
      })
      .catch((err) => console.error("Error updating status:", err));
  };

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "800px",
        margin: "0 auto",
        backgroundImage: `url('/logo.jpg')`, // Using the image from the public folder
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        color: "white", // Adjust text color for visibility
        textShadow: "1px 1px 5px rgba(0, 0, 0, 0.7)", // Improves readability
      }}
    >
      <h2 style={{ textAlign: "center", padding: "10px", background: "rgba(0, 0, 0, 0.5)", borderRadius: "10px" }} className="dashboard-title">
        Manager Dashboard - Pending Requests
      </h2>
      {pendingRequests.length > 0 ? (
        <table style={{ width: "100%", borderCollapse: "collapse", background: "rgba(255, 255, 255, 0.8)", borderRadius: "10px", padding: "10px", color: "black" }}>
          <thead>
            <tr style={{ background: "#333", color: "white" }}>
              <th style={{ textAlign: "center" }}>registrationNumber</th>
              <th style={{ textAlign: "center" }}>Reason</th>
              <th style={{ textAlign: "center" }}>username</th>
              <th style={{ textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingRequests.map((req) => (
              <tr key={req.id}>
                <td style={{ textAlign: "center" }}>{req.registrationNumber}</td>
                <td style={{ textAlign: "center" }}>{req.reason}</td>
                <td style={{ textAlign: "center" }}>{req.userId || "N/A"}</td>
                <td style={{ textAlign: "center" }}>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <button
                      style={{
                        marginRight: "10px",
                        padding: "5px 10px",
                        background: "green",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "5px",
                      }}
                      onClick={() => updateRequestStatus(req.id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      style={{
                        padding: "5px 10px",
                        background: "red",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "5px",
                      }}
                      onClick={() => updateRequestStatus(req.id, "rejected")}
                    >
                      Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ textAlign: "center", background: "rgba(0, 0, 0, 0.5)", padding: "10px", borderRadius: "10px" }} className="dashboard-title">
          No pending requests
        </p>
      )}
    </div>
  );
};

export default ManagerDashboard;

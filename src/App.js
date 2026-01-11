import './App.css';
import logo from './logo.jpg';
import React, { useState, useEffect } from "react";
import axios from "axios";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import ManagerDashboard from "./ManagerDashboard"; // <-- Adjust path if needed
import { useNavigate } from 'react-router-dom';


function App() {
  const [userId, setUserId] = useState(localStorage.getItem("userId") || "");
  const [password, setPassword] = useState("");
  const [hasRequested, setHasRequested] = useState(false);
const [requestHistory, setRequestHistory] = useState([]);

  const [isLoggedIn, setIsLoggedIn] = useState(!!userId);
  const [isRegistering, setIsRegistering] = useState(false);
  const [departments] = useState([
    "Computer Science",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Business Administration",
  ]);
  const [professors, setProfessors] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedProfessor, setSelectedProfessor] = useState(""); 
  const [requestDetails, setRequestDetails] = useState({ reason: "", registrationNumber: "" });
  const [requestStatus, setRequestStatus] = useState("");
  const [view, setView] = useState("main"); // values: 'main', 'history'
  const [history, setHistory] = useState([]);
const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const [professorDetails, setProfessorDetails] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch Professors based on Department
 useEffect(() => {
  const user = localStorage.getItem("userId");
  if (user) {
    setIsLoggedIn(true);
  } else {
    setIsLoggedIn(false);
  }
}, []);


  useEffect(() => {
  if (selectedDepartment) {
    axios
      .get(`http://localhost:3001/api/professors/${selectedDepartment}`) // ✅ fixed
      .then((response) => setProfessors(response.data))
      .catch((error) => console.error("Error fetching professors:", error));
  }
}, [selectedDepartment]);


  // Fetch Request Status when user logs in
  useEffect(() => {
    if (isLoggedIn && userId) {
      axios
        .get(`http://localhost:3001/api/requestStatus/${userId}`)
        .then((response) => {
          if (response.data.status) {
            setRequestStatus(response.data.status);
            if (response.data.status === "approved" && response.data.professor) {
              // Fetch professor details if request is approved
              setProfessorDetails(response.data.professor);
            }
          }
        })
        .catch((error) => console.error("Error fetching request status:", error));
    }
  }, [isLoggedIn, userId]);
  useEffect(() => {
  if (isLoggedIn && view === "history") {
    axios
      .get(`http://localhost:3001/api/requests/history/${userId}`)
      .then((res) => setHistory(res.data))
      .catch((err) => console.error("Failed to fetch request history:", err));
  }
}, [isLoggedIn, view]);


  // Handle Request Submission
  const handleFormSubmission = (e) => {
  e.preventDefault();

  if (hasSubmitted || requestStatus === "pending" || requestStatus === "approved") {
    alert("You have already submitted a request. Please wait for the manager to respond.");
    return;
  }

  if (!selectedProfessor || !requestDetails.reason || !requestDetails.registrationNumber) {
    alert("All fields are required.");
    return;
  }

  setIsSubmitting(true);

  axios.post("http://localhost:3001/api/requests", {
    userId,
    reason: requestDetails.reason,
    registrationNumber: requestDetails.registrationNumber,
    professorId: selectedProfessor,
  })
    .then(() => {
      alert("Request submitted successfully!");
      setRequestStatus("pending");
      setHasSubmitted(true);
    })
    .catch((err) => {
      console.error("Error submitting request:", err);
      alert("Failed to submit request. Please try again.");
    })
    .finally(() => {
      setIsSubmitting(false);
    });
};

  

  // Handle authentication (Login/Registration)
  const handleAuth = () => {
    setErrorMessage("");
    if (isRegistering) {
      axios
        .post("http://localhost:3001/auth/register", { userId, password })
        .then((response) => {
          if (response.data.message === "✅ Account created successfully!") {
            alert("Account created successfully! You can now log in.");
            setIsRegistering(false);
          } else {
            setErrorMessage(response.data.message);
          }
        })
        .catch((error) => {
          setErrorMessage("Error during registration, Change username and then try again.");
        });
    } else {
      axios
        .post("http://localhost:3001/auth/login", { userId, password })
        .then((response) => {
          if (response.data.message === "✅ Login successful!") {
            alert("Login successful!");
            localStorage.setItem("userId", userId);
            setIsLoggedIn(true);
          } else {
            setErrorMessage(response.data.message);
          }
        })
        .catch((error) => {
          setErrorMessage("Authentication failed! Check credentials (username and password).");
        });
    }
  };

  // Logout and Reset State
  const handleLogout = () => {
    localStorage.removeItem("userId");
    setIsLoggedIn(false);
    setUserId("");
    setPassword("");
    setSelectedDepartment("");
    setSelectedProfessor("");
    setRequestDetails({ reason: "", registrationNumber: "" });
    setRequestStatus("");
    setProfessorDetails(null);
  };

  return (
    <div className="App" style={{ padding: "20px", textAlign: "center" }}>
      <h1 className="animated-name">
  <span>Welcome </span> 
  <span>to the </span> 
  <span>Professor Contact Request System</span>
</h1>


     {!isLoggedIn ? (
  <div className="auth-container">
    <h3>{isRegistering ? "Create Your Account" : "Welcome Back!"}</h3>
    <input
      type="text"
      placeholder="User ID"
      value={userId}
      onChange={(e) => setUserId(e.target.value)}
    />
    <input
      type="password"
      placeholder="Password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
    />
    <button onClick={handleAuth}>
      {isRegistering ? "Register" : "Login"}
    </button>
    {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
    <p>
      {isRegistering ? "Already have an account? " : "Don't have an account? "}
      <span onClick={() => setIsRegistering(!isRegistering)}>
        {isRegistering ? "Login" : "Register"}
      </span>
    </p>
    <p className="auth-quote">
      {isRegistering
        ? "“Start your journey with us.”"
        : "“Reconnect to continue building your future.”"}
    </p>
  </div>
) : (
  <div className="welcome-section">
    <h3><strong>Welcome, {userId}</strong></h3>
    <button onClick={handleLogout}>Logout</button>
    <p className="auth-quote">“Empowering your academic path, one connection at a time.”</p>
  </div>
)}
{isLoggedIn && (<>
<div className="tabs">
  <button onClick={() => {
  setView("main");
  setSelectedDepartment("");
  setSelectedProfessor("");
  setRequestDetails({ reason: "", registrationNumber: "" });
  setRequestStatus("");
  setErrorMessage("");
  setIsSubmitting(false);
  setHasSubmitted(false);
}}>Make New Request</button>

  <button onClick={() => {
    axios.get(`http://localhost:3001/api/requests/history/${userId}`)
      .then((res) => {
        setHistory(res.data);
        setView("history");
      })
      .catch(() => alert("Failed to load history."));
  }}>View History</button>
</div>
{view === "history" && (
  <div className="history-section">
    <h2>Request History</h2>
    {history.length === 0 ? (
      <p>No previous requests.</p>
    ) : (
      <ul>
        {history.map((req) => (
          <li key={req.id}>
            <strong>Reason:</strong> {req.reason}<br />
            <strong>Professor:</strong> {req.professor_name} ({req.department})<br />
            <strong>Status:</strong> {req.status}
             <p><strong>Submitted at:</strong> {new Date(req.createdAt).toLocaleString()}</p>
          </li>
        ))}
      </ul>
    )}
  </div>
)}

</>
)}



      {/* Request Status */}
      {isLoggedIn && requestStatus && (
        <div>
          <h3>Request Status</h3>
          {requestStatus === "pending" ? (
            <p>Your request is pending.</p>
          ) : (
            <>
              <p>Status: {requestStatus}</p>
              {requestStatus === "approved" && professorDetails && (
  <div className="table-container fade-in-section">
  <h4>Professor Details</h4>
  <table>
    <thead>
      <tr>
        <th>Field</th>
        <th>Details</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>ID</strong></td><td>{professorDetails.id || "N/A"}</td></tr>
      <tr><td><strong>Name</strong></td><td>{professorDetails.name || "N/A"}</td></tr>
      <tr><td><strong>Email</strong></td><td>{professorDetails.email || "N/A"}</td></tr>
      <tr><td><strong>Contact</strong></td><td>{professorDetails.contact || "N/A"}</td></tr>
      <tr><td><strong>Department</strong></td><td>{professorDetails.department || "N/A"}</td></tr>
      <tr><td><strong>Course</strong></td><td>{professorDetails.course || "N/A"}</td></tr>
      <tr><td><strong>Research Center</strong></td><td>{professorDetails.researchCenter || "N/A"}</td></tr>
      <tr><td><strong>Office Hours</strong></td><td>{professorDetails.officeHours || "N/A"}</td></tr>
      <tr><td><strong>Qualifications</strong></td><td>{professorDetails.qualifications || "N/A"}</td></tr>
      <tr><td><strong>Research Interests</strong></td><td>{professorDetails.researchInterests || "N/A"}</td></tr>
      <tr><td><strong>Office Location</strong></td><td>{professorDetails.officeLocation || "N/A"}</td></tr>
      <tr><td><strong>Office Contact Number</strong></td><td>{professorDetails.officeContactNumber || "N/A"}</td></tr>
      <tr>
        <td><strong>LinkedIn Profile</strong></td>
        <td>{professorDetails.linkedinProfile ? (
          <a href={professorDetails.linkedinProfile} target="_blank" rel="noopener noreferrer">View</a>
        ) : "N/A"}</td>
      </tr>
      <tr>
        <td><strong>ResearchGate Profile</strong></td>
        <td>{professorDetails.researchGateProfile ? (
          <a href={professorDetails.researchGateProfile} target="_blank" rel="noopener noreferrer">View</a>
        ) : "N/A"}</td>
      </tr>
    </tbody>
  </table>
</div>
              )}


            </>
          )}
        </div>
      )}

      {/* Professor Request Form */}
      {view === "main" && isLoggedIn && requestStatus !== "approved" && (
        <div>
          <h3>Select Department and Submit Request</h3>
                    <select
            value={selectedDepartment}
            onChange={(e) => {
              setSelectedDepartment(e.target.value);
              setSelectedProfessor(""); // Reset professor on department change
            }}
          >
            <option value="">Select Department</option>
            {departments.map((dept, idx) => (
              <option key={idx} value={dept}>{dept}</option>
            ))}
          </select>

          {professors.length > 0 && (
            <select
              value={selectedProfessor}
              onChange={(e) => setSelectedProfessor(e.target.value)}
            >
              <option value="">Select Professor</option>
              {professors.map((prof) => (
                <option key={prof.id} value={prof.id}>
                  {prof.name}
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            placeholder="Reason for Request"
            value={requestDetails.reason}
            onChange={(e) => setRequestDetails({ ...requestDetails, reason: e.target.value })}
          />
          <input
            type="text"
            placeholder="Registration Number"
            value={requestDetails.registrationNumber}
            onChange={(e) => setRequestDetails({ ...requestDetails, registrationNumber: e.target.value })}
          />
          <button onClick={handleFormSubmission} disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Request"}
          </button>
        </div>
      )}
    </div>
  );
}

const AppWrapper = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/manager" element={<ManagerDashboard />} />
      </Routes>
    </Router>
  );
};

export default AppWrapper;
// Frontend/src/Component/AcceptInvite.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { CheckCircle, XCircle } from "lucide-react";
import "./AuthForm.css";

const AcceptInvite = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [email, setEmail] = useState("");

  useEffect(() => {
    acceptInvitation();
  }, [token]);

  const acceptInvitation = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/invitations/accept/${token}`,
      );
      setEmail(res.data.email);
      setStatus("success");
    } catch (error) {
      setStatus("error");
    }
  };

  return (
    <div className="container">
      <div className="form-container">
        {status === "loading" && (
          <div style={{ textAlign: "center", color: "white" }}>
            <h2>Processing invitation...</h2>
          </div>
        )}

        {status === "success" && (
          <div style={{ textAlign: "center" }}>
            <CheckCircle
              size={64}
              color="#22c55e"
              style={{ margin: "0 auto 20px" }}
            />
            <h2 style={{ color: "white", marginBottom: "16px" }}>
              Invitation Accepted!
            </h2>
            <p style={{ color: "#cbd5f5", marginBottom: "24px" }}>
              Welcome! Please sign up with: <strong>{email}</strong>
            </p>
            <Link
              to="/signup"
              className="submit-btn"
              style={{ textDecoration: "none", display: "block" }}
            >
              Sign Up Now
            </Link>
          </div>
        )}

        {status === "error" && (
          <div style={{ textAlign: "center" }}>
            <XCircle
              size={64}
              color="#ef4444"
              style={{ margin: "0 auto 20px" }}
            />
            <h2 style={{ color: "white", marginBottom: "16px" }}>
              Invalid Invitation
            </h2>
            <p style={{ color: "#cbd5f5", marginBottom: "24px" }}>
              This invitation link is invalid or has expired.
            </p>
            <Link
              to="/login"
              className="submit-btn"
              style={{ textDecoration: "none", display: "block" }}
            >
              Go to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default AcceptInvite;

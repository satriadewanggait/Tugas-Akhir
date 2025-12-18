// src/components/Login.jsx

import React, { useState } from 'react';
import api from '../services/api'; 

const Login = ({ onLoginSuccess }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await api.post('/login', { email, password });
            const { user, token } = response.data;
            onLoginSuccess(user, token);
        } catch (err) {
            setError(err.response?.data?.message || 'Kredensial tidak valid atau server error.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={pageWrapper}>
            <div style={loginBox}>
                <h2 style={title}>📚 Login Admin Toko Buku</h2>
                <p style={subtitle}>Masuk untuk mengelola inventaris buku</p>

                {error && <p style={errorText}>{error}</p>}
                
                <form onSubmit={handleSubmit}>
                    <div style={formGroup}>
                        <label style={label}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={input}
                        />
                    </div>
                    <div style={formGroup}>
                        <label style={label}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={input}
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading} 
                        style={button(loading)}
                    >
                        {loading ? 'Memuat...' : 'Masuk'}
                    </button>
                </form>
            </div>
        </div>
    );
};

/* ----------------------- STYLING ------------------------ */

const pageWrapper = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#f5f3e8",
    padding: "20px"
};

const loginBox = {
    width: "100%",
    maxWidth: "400px",
    backgroundColor: "white",
    padding: "30px 25px",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    border: "2px solid #e2d5b7"
};

const title = {
    fontSize: "26px",
    fontWeight: "700",
    color: "#6b4f2e",
    textAlign: "center",
    marginBottom: "5px"
};

const subtitle = {
    textAlign: "center",
    color: "#8b6f47",
    marginBottom: "20px",
    fontSize: "14px"
};

const errorText = {
    color: "red",
    background: "#ffe5e5",
    padding: "8px 12px",
    borderRadius: "4px",
    marginBottom: "15px",
    textAlign: "center",
    border: "1px solid #ffbdbd"
};

const formGroup = {
    marginBottom: "15px"
};

const label = {
    display: "block",
    marginBottom: "5px",
    color: "#5a4632",
    fontWeight: "600",
};

const input = {
    width: "100%",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #c8b495",
    background: "#faf7f0",
    fontSize: "14px",
    outline: "none",
};

const button = (loading) => ({
    width: "100%",
    padding: "12px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: loading ? "#8d8d8d" : "#6b4f2e",
    color: "white",
    fontSize: "16px",
    fontWeight: "600",
    cursor: loading ? "not-allowed" : "pointer",
    marginTop: "10px",
    transition: "0.3s"
});

export default Login;

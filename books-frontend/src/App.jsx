// src/App.jsx

import React, { useState } from "react";
import Login from "./components/Login.jsx";
import ProductList from "./components/ProductList.jsx";
import api from './services/api'; 

function App() {
    const [token, setToken] = useState(localStorage.getItem('token')); 
    
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem('user');
        
        if (storedUser) {
            try {
                return JSON.parse(storedUser); 
            } catch (e) {
                console.error("Error parsing user data from localStorage:", e);
                localStorage.removeItem('user');
                return null;
            }
        }
        return null;
    });
    
    const handleLoginSuccess = (userData, newToken) => {
        setToken(newToken);
        setUser(userData);
        
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const handleLogout = async () => {
        if (token) {
            try {
                await api.post('/logout'); 
            } catch (error) {
                console.error("Logout API error:", error);
            }
        }
        
        setToken(null);
        setUser(null);
        
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    if (!token) {
        return (
            <div style={fullPage}>
                <Login onLoginSuccess={handleLoginSuccess} />
            </div>
        );
    }

    return (
        <div style={fullPage}>
            <header style={headerStyle}>
                <h1 style={titleStyle}>📚 Sistem Inventaris Buku</h1>
                <p style={subtitleStyle}>Laravel + React — Toko Buku Modern</p>
            </header>

            <div style={contentStyle}>
                <ProductList 
                    authToken={token} 
                    user={user} 
                    onLogout={handleLogout} 
                />
            </div>
        </div>
    );
}

/* -------- FULLSCREEN STYLES -------- */

const fullPage = {
    minHeight: "100vh",
    width: "100%",
    margin: 0,
    padding: 0,
    backgroundColor: "#f5f3e8",
    fontFamily: "'Segoe UI', sans-serif",
    display: "flex",
    flexDirection: "column",
};

const headerStyle = {
    textAlign: "center",
    padding: "25px 10px",
    backgroundColor: "#faf5dd",
    borderBottom: "3px solid #dcc9a3",
};

const titleStyle = {
    margin: 0,
    fontSize: "32px",
    fontWeight: "700",
    color: "#6b4f2e",
};

const subtitleStyle = {
    marginTop: "6px",
    fontSize: "16px",
    color: "#8b6f47",
};

const contentStyle = {
    flex: 1,
    padding: "20px",
    overflow: "auto",
};

export default App;

import React from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/About.css";

export default function About() {
  const navigate = useNavigate();

  const goToChat = () => {
    navigate("/");
  };

  return (
    <div className="about-page">
      <header className="about-header">About Us - Blink Meet</header>

      <div className="about-container">
        <div className="about-card">
          <h2>Our Mission</h2>
          <p>
            Blink Meet is built with one goal in mind — to make online
            conversations faster, smoother, and more personal. Whether you’re
            meeting a friend, connecting with a stranger, or collaborating with
            a team, Blink Meet makes it effortless and fun.
          </p>

          <h2>Who We Are</h2>
          <p>
            We’re a passionate team of developers and designers who believe
            communication should be instant and seamless. With Blink Meet, you
            can enjoy secure video calls, real-time chat, and a simple user
            interface designed for everyone.
          </p>

          <h2>Our Features</h2>
          <div className="features">
            <div className="feature">
              <h3>🔒 Secure Connections</h3>
              <p>Your privacy matters — all calls are encrypted for safety.</p>
            </div>
            <div className="feature">
              <h3>⚡ Lightning Fast</h3>
              <p>
                Enjoy real-time conversations without lag or interruptions.
              </p>
            </div>
            <div className="feature">
              <h3>🌍 Global Reach</h3>
              <p>Connect with anyone, anywhere in the world instantly.</p>
            </div>
            <div className="feature">
              <h3>🎯 Easy to Use</h3>
              <p>
                A clean, intuitive design so you can focus on the conversation.
              </p>
            </div>
          </div>

          {/* Chat Now Button */}
          <div className="chat-now-container">
            <button className="chat-now-btn" onClick={goToChat}>
              💬 Chat Now
            </button>
          </div>
        </div>
      </div>

      <footer className="about-footer">
        &copy; {new Date().getFullYear()} Blink Meet. All rights reserved.
      </footer>
    </div>
  );
}

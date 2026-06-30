// components/common/DemoPopup.jsx
"use client";

import { useState } from "react";

export default function DemoPopup({ isVisible, onClose, title = "Demo Project" }) {
  if (!isVisible) return null;

  return (
    <div className="demo-overlay">
      <div className="demo-popup">
        <span className="demo-close-icon" onClick={onClose}>✕</span>

        <div className="demo-icon">🚫</div>
        <h3>{title}</h3>
        <p>
          This is a demonstration project.<br />
          This action is disabled to manage database costs.
        </p>
        <p>
          For real implementation or collaboration,<br />
          please contact the author.
        </p>

        <a 
          href="https://yourwebsite.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="demo-main-link"
        >
          Visit Main Website →
        </a>

        <button onClick={onClose} className="demo-secondary-btn">
          Got it
        </button>
      </div>
    </div>
  );
}
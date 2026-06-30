// components/common/ConfirmModal.js
"use client";

import { useState } from "react";
import { getRoleColor } from '@/lib/utils';

export default function ConfirmModal({
  role,
  triggerText,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showDemoPopup, setShowDemoPopup] = useState(false);

  // const handleConfirm = async (e) => {
  //   e.preventDefault();
  //   if (onConfirm) {
  //     await onConfirm();
  //   } else {
  //     const form = e.target.closest("form");
  //     if (form) form.requestSubmit();
  //   }
  //   setIsOpen(false);
  // };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setIsOpen(false);
    
    setShowDemoPopup(true);
  };
  
  const roleColor = getRoleColor(role);

  return (
    <>
      <button type="button" className="button" style={{background: roleColor}} onClick={() => setIsOpen(true)}>
        {triggerText}
      </button>

      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ background: roleColor }}>
              <i className="fas fa-exclamation-circle"></i>
              <h3>{title}</h3>
            </div>
            <div className="modal-body">
              <p>{message}</p>
            </div>
            <div className="modal-footer">
              <button onClick={handleConfirm} className="button btn-overlay btn-action">
                {confirmText}
              </button>
              <button onClick={() => setIsOpen(false)} className="button btn-overlay btn-cancel">
                {cancelText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Demo Popup */}
      {showDemoPopup && (
        <div className="demo-overlay">
          <div className="demo-popup">
            <span
              className="demo-close-icon"
              onClick={() => setShowDemoPopup(false)}
            >
              ✕
            </span>

            <div className="demo-icon">🚫</div>
            <h3>Demo Project</h3>
            <p>
              This is a demonstration project.<br />
              This action is disabled to manage database costs.
            </p>
            <p>
              For real implementation or more information,<br />
              please contact the author.
            </p>

            <a
              href="https://muddasar-ali.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="demo-main-link"
            >
              Contact Author →
            </a>

            <a
              href="https://nafeesa-mushtaq-portfolio-smoky.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="demo-main-link"
            >
              Contact 2nd Author →
            </a>

          </div>
        </div>
      )}
    </>
  );
}
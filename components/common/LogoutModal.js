// components/common/LogoutModal.js
"use client";

export default function LogoutModal({ isOpen, onClose, color, onConfirm }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header" style={{background: color}}>
          <i className="fas fa-sign-out-alt"></i>
          <h3>Confirm Logout</h3>
        </div>
        <div className="modal-body">
          <p>Are you sure you want to logout from your account?</p>
        </div>
        <div className="modal-footer">
          <button className="button btn-overlay btn-cancel" onClick={onClose}>
            <i className="fas fa-times"></i>
            Cancel
          </button>
          <button className="button btn-overlay btn-confirm" onClick={onConfirm}>
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
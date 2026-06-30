import Link from "next/link";

export default function RestrictedPage() {
  return (
    <div className="restricted-page">
      <div className="restricted-card">
        <i className="fas fa-lock"></i>

        <h1>Access Restricted</h1>

        <p>
          Your account currently has limited access due to its status.
        </p>

        <p>
          Only <strong>Dashboard</strong> and <strong>Profile</strong> pages are
          available until your account is approved or activated.
        </p>

        <Link href="/" className="button">
          Go Back
        </Link>
      </div>
    </div>
  );
}
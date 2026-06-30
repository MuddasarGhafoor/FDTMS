// components/layout/Navbar.js
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="container">
        <div className="logo"><Link href="/">FDTMS</Link></div>

        <ul className="nav-links">
          <li><Link href="/">Home</Link></li>
          <li><Link href="/login">Login</Link></li>
        </ul>
      </div>
    </nav>
  );
}
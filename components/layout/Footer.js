// components/layout/Footer.js
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3>References</h3>
            <p>
              Flood Donation Tracking Management System
              <br />
              National Disaster Management Authority
            </p>
          </div>
          <div>
            <h3>Quick Links</h3>
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/login">Login</a></li>
            </ul>
          </div>
          <div>
            <h3>Follow Us</h3>
            <div className="social">
              <a href="#" aria-label="Facebook">
                <i className="fab fa-facebook-f" aria-hidden="true"></i>
              </a>
              <a href="#" aria-label="Twitter">
                <i className="fab fa-twitter" aria-hidden="true"></i>
              </a>
              <a href="#" aria-label="Instagram">
                <i className="fab fa-instagram" aria-hidden="true"></i>
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} FDTMS • Government of Pakistan • All Rights Reserved</p>
        </div>
      </div>
    </footer>
  );
}
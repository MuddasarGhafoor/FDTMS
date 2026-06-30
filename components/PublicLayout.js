// components/PublicLayout.js
import Navbar from "./layout/Navbar";
import Footer from "./layout/Footer";

export default function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="public-layout">{children}</main>
      <Footer />
    </>
  );
}
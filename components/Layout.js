import NavBar from './NavBar';
import Footer from './Footer';

export default function Layout({ children }) {
  return (
    <div className="yd-shell">
      <NavBar />
      <main className="yd-shell__main">{children}</main>
      <Footer />
    </div>
  );
}

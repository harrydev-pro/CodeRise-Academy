import { Suspense } from "react";
import { Link, Outlet } from "react-router-dom";
import { ArrowLeft, Code2 } from "lucide-react";
import Loader from "../components/common/Loader";
import ThemeToggle from "../features/theme/ThemeToggle";
import BrandMark from "../components/common/BrandMark";

export default function AuthLayout() {
  return (
    <main className="auth-layout">
      <aside className="auth-aside">
        <Link to="/" className="auth-brand"><BrandMark size={30} /> CodeRise Academy</Link>
        <div className="auth-aside-copy"><span className="auth-aside-kicker">YOUR FUTURE STARTS HERE</span><p className="auth-aside-title">Grow your skills.<br/><span>Shape your future.</span></p><p>Learn from practical lessons, build real projects, and take the next step in your technology journey.</p></div>
        <div className="auth-art"><div className="auth-art-window"><div><i/><i/><i/></div><Code2 size={64} aria-hidden="true"/><span>build( your_future )</span></div></div>
        <p className="auth-aside-foot">Learn. Build. Grow.</p>
      </aside>
      <section className="auth-main"><div className="auth-main-top"><Link to="/" className="auth-mobile-brand"><BrandMark size={30} /> CodeRise Academy</Link><div className="flex items-center gap-3"><Link to="/" className="auth-back"><ArrowLeft size={15}/> Back home</Link><ThemeToggle /></div></div><div className="auth-main-content cr-fade-in"><Suspense fallback={<Loader />}><Outlet /></Suspense></div></section>
    </main>
  );
}

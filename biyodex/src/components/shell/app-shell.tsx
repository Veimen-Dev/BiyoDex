import Link from "next/link";
import { ActiveNavigation } from "@/components/shell/active-navigation";
import { ThemeToggle } from "@/features/shell/theme-toggle";
import { MotionEffects } from "@/features/shell/motion-effects";
import { SoundEffects } from "@/features/shell/sound-effects";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-frame">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside className="sidebar" aria-label="Primary navigation">
        <Link href="/" className="brand-lockup" aria-label="BiyoDex Command Center">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span><strong>BIYO<span>DEX</span></strong><small>FIELD RESEARCH SYSTEM</small></span>
        </Link>
        <div className="rail-label">WORKSPACE <span>PH / 01</span></div>
        <nav className="nav-list"><ActiveNavigation /></nav>
        <div className="sidebar-foot"><span className="status-light" /> SOURCE REVIEW MODE <span className="version">UI 0.2</span></div>
      </aside>

      <div className="workspace">
        <MotionEffects />
        <header className="topbar">
          <div className="topbar-context"><span className="context-dot" /> PHILIPPINE BIODIVERSITY <span className="context-divider">/</span> RESEARCH PLATFORM</div>
          <div className="topbar-right"><ThemeToggle/><SoundEffects/><span className="system-status"><i /> LOCAL SOURCE INDEX</span><span className="topbar-separator" /><span className="clock-label">DATABASE <b>CONNECTED</b></span><button className="menu-button" aria-label="Open navigation" aria-controls="mobile-navigation" popoverTarget="mobile-navigation">MENU <span>☰</span></button></div>
        </header>
        <nav id="mobile-navigation" className="mobile-nav" popover="auto" aria-label="Mobile navigation"><ActiveNavigation mobile /></nav>
        <main id="main-content" className="main-content">{children}</main>
        <footer className="site-footer"><span>BIYODEX <b>RESEARCH PLATFORM</b></span><span>PHILIPPINES <i>•</i> SOURCE REVIEW PREVIEW</span></footer>
      </div>
    </div>
  );
}

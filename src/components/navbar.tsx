"use client";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNavigation } from "@/components/mobile-navigation";
import { navigation, personalInfo } from "@/config/site";

export function Navbar() {
  const pathname = usePathname();
  return <header className="site-header"><div className="wrap-shell nav-shell"><Link className="wordmark" href="/" aria-label={`Inicio de ${personalInfo.brand}`}><span aria-hidden="true"><BrandMark className="identity-symbol" /></span>code strokes<span className="brand-period">.</span></Link><nav className="desktop-nav" aria-label="Principal">{navigation.map(item => <Link key={item.href} href={item.href} aria-current={(item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)) ? "page" : undefined}>{item.label}</Link>)}</nav><div className="nav-tools"><ThemeToggle /><a className="nav-contact" href={`mailto:${personalInfo.email}`}>Hablemos</a><MobileNavigation /></div></div></header>;
}

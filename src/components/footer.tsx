import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { personalInfo } from "@/config/site";

export function Footer() {
  return <footer className="site-footer wrap-shell"><div className="footer-top"><Link className="wordmark" href="/"><span aria-hidden="true"><BrandMark className="identity-symbol" /></span>code strokes.</Link><p>Ideas con intención. Software con propósito.</p><div><a href={personalInfo.github} target="_blank" rel="noreferrer">GitHub</a><a href={personalInfo.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={`mailto:${personalInfo.email}`}>Correo</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {personalInfo.name}</span><span>HECHO CON CURIOSIDAD Y CÓDIGO.</span></div></footer>;
}

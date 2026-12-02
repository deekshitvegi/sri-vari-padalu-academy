"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Phone } from "lucide-react";
import type { SiteContent } from "../data";
import { SiteMotion } from "./site-motion";
import { MotionToggle } from "./motion-toggle";
import { MorphingNavigation } from "./morphing-navigation";
import { EnquiryLink, EnquiryProvider } from "./enquiry-panel";
import { SplitWords } from "./split-words";
import { RouteCurtain } from "./route-curtain";
import { Cursor } from "./cursor";

function Brand({ header }: { header: SiteContent["header"] }) {
  return <Link className="brand" href="/" aria-label="Sri Vari Padalu Academy home">
    <span className="brand-copy"><strong>{header.brandTitle}</strong><small>{header.brandSubtitle}</small></span>
  </Link>;
}

function Header({ content }: { content: Pick<SiteContent, "header" | "navigation" | "programs"> }) {
  return <header className="site-header"><div className="header-shell"><MorphingNavigation content={content} /></div></header>;
}

function Footer({ content }: { content: Pick<SiteContent, "academy" | "header" | "footer" | "navigation"> }) {
  const { academy, header, footer, navigation } = content;
  const enquiry = ["/admissions", "/contact"].includes(footer.ctaHref);
  return <footer className="site-footer">
    <div className="temple-border" aria-hidden="true" />
    <div className="footer-inner">
      <div className="footer-hero">
        <div>{footer.eyebrow && <p className="kicker">{footer.eyebrow}</p>}<h2><SplitWords text={footer.title} chars /></h2></div>
        {enquiry ? <EnquiryLink className="footer-action">{footer.ctaLabel}<ArrowUpRight aria-hidden="true" /></EnquiryLink> : <Link className="footer-action" href={footer.ctaHref}>{footer.ctaLabel}<ArrowUpRight aria-hidden="true" /></Link>}
      </div>
      <div className="footer-grid">
        <div><Brand header={header} /><p>{academy.description}</p><div className="footer-socials"><a href={academy.instagram} target="_blank" rel="noreferrer">Instagram</a><a href={academy.youtube} target="_blank" rel="noreferrer">YouTube</a></div></div>
        <div><span className="footer-label">{footer.exploreLabel}</span>{navigation.filter((item) => item.visible && item.href !== "/").map((item) => <Link key={item.id} href={item.href} target={item.external ? "_blank" : undefined} rel={item.external ? "noreferrer" : undefined}>{item.label}</Link>)}</div>
        <div><span className="footer-label">{footer.visitLabel}</span><p>{academy.address}</p><a href={`tel:${academy.phoneHref}`}><Phone size={16} aria-hidden="true" />{academy.phone}</a><a className="footer-email" href={`mailto:${academy.email}`}>{academy.email}</a></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} {footer.copyright}</span><MotionToggle /></div>
    </div>
  </footer>;
}

export function SiteFrame({ children, content }: { children: React.ReactNode; content: Pick<SiteContent, "academy" | "header" | "footer" | "navigation" | "programs" | "classTimings"> }) {
  const pathname = usePathname();
  const adminRoute = pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/fullyeditmode";

  const page = <>
    <a className="skip-link" href="#main-content">Skip to main content</a>
    {!adminRoute && <Header content={content} />}
    <main id="main-content" tabIndex={-1} key={pathname}>{children}</main>
    <SiteMotion />
    {!adminRoute && <Footer content={content} />}
    {!adminRoute && <RouteCurtain brand={content.header.brandTitle} />}
    {!adminRoute && <Cursor />}
  </>;
  return adminRoute ? page : <EnquiryProvider academy={content.academy} programs={content.programs} schedules={content.classTimings}>{page}</EnquiryProvider>;
}

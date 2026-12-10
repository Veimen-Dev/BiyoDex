"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/components/shell/navigation";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function ActiveNavigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  if (mobile) {
    return <>{navigation.map((item) => <Link key={item.href} href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined}><span>{item.code}</span>{item.label}</Link>)}</>;
  }

  return <>{navigation.map((item) => {
    const active = isActive(pathname, item.href);
    return <Link key={item.href} href={item.href} className={`nav-item ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>
      <span className="nav-code">{item.code}</span><span className="nav-copy"><span>{item.label}</span><small>{item.description}</small></span>
      {active && <span className="active-dot" aria-hidden="true" />}
    </Link>;
  })}</>;
}

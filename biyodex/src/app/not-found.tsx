import Link from "next/link";
import { Panel } from "@/components/ui/panel";

export default function NotFound() {
  return <div className="module-page"><div className="eyebrow"><span>RECORD NOT FOUND</span><span className="eyebrow-line"/><span>404</span></div><Panel className="not-found-panel"><span className="field-label">NO PUBLISHED MATCH</span><h1>This record is not in the current index.</h1><p>Check the name or return to a directory. The current source set contains a limited group of plant records.</p><div><Link href="/biodex">Open BioDex</Link><Link href="/">Return to Command Center</Link></div></Panel></div>;
}

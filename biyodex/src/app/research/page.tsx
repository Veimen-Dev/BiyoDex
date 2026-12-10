import type { Metadata } from "next";
import Link from "next/link";
import { Panel } from "@/components/ui/panel";
import { herbProfiles, sourceFiles } from "@/features/herbdex/plants";
export const metadata: Metadata = { title: "Research Archive" };

const auditItems = [
  { title: "Yerba buena name conflict", detail: "The dossier leaves Clinopodium douglasii versus Mentha treatments unresolved. It says not to merge them without primary taxonomic verification." },
  { title: "Lagundi taxonomic scope", detail: "Medicinal references use Vitex negundo, while a Philippine taxonomic study treats the Vitex trifolia complex. Keep the source-specific treatments distinct until checked." },
  { title: "Bayabas locality conflict", detail: "The earlier compendium reports 14 locality/voucher references; the new dossier says specific localities were not established in the snippets it reviewed. Check original herbarium accessions before mapping." },
  { title: "Dossier method limitation", detail: "The dossier says it relied partly on search snippets and could not directly inspect POWO, WFO, IUCN assessments, or full DOH monographs. Its citations are leads, not verified claim support." },
  { title: "Geographic precision", detail: "Five source entries are listed for Akapulko and cultivated Bawang. None has coordinates, precision, or datum; they remain unmapped and record types stay separate." },
  { title: "Image attribution", detail: "The earlier workbook flags stock images without license identifiers. Do not publish those images until rights and credits are confirmed." },
];

export default function Page() {
  return <div className="module-page">
    <div className="eyebrow"><span>MODULE 05</span><span className="eyebrow-line"/><span>SOURCE AND CLAIM INDEX</span></div>
    <div className="module-heading"><div><h1>Research Archive</h1><p>Source files and review questions currently attached to this project.</p></div><span className="status-badge status-neutral"><i/>NOT YET VERIFIED</span></div>
    <div className="source-list">{sourceFiles.map((source, index) => <Link href={`/research/${source.id}`} className="source-card panel" key={source.id}><div className="source-number">0{index + 1}</div><div><span className="field-label">USER-SUPPLIED SOURCE FILE</span><h2>{source.title}</h2><p>{source.description}</p></div><span className="status-badge status-neutral"><i/>SOURCE NOTES ↗</span></Link>)}</div>
    <div className="section-heading"><div><h2>Review notes carried forward</h2><p>These are source-document statements, not completed BiyoDex verification.</p></div><span className="section-index">{String(auditItems.length).padStart(2,"0")} ITEMS</span></div>
    <div className="audit-list">{auditItems.map((item, index) => <Panel className="audit-item" key={item.title}><span className="audit-index">0{index + 1}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div></Panel>)}</div>
    <section className="source-notice"><div className="eyebrow">TEN INDEXED PROFILES</div><p>{herbProfiles.length} plant records are available in BioDex and HerbDex. Each profile needs claim-level citations before it can be marked reviewed or published.</p><Link href="/biodex">Open BioDex directory ↗</Link></section>
  </div>;
}

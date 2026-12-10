import Image from "next/image";
import imageManifest from "@/features/herbdex/plant-images.json";
import type { DatabasePlantImage } from "@/lib/biodiversity";

type ManifestImage = { title: string; imageUrl: string; localPath?: string; artist: string; license: string };
type Props = { slug: string; name: string; scientificName: string; variant?: "card" | "detail"; profileImage?: DatabasePlantImage | null };

export function PlantCoverImage({ slug, name, scientificName, variant = "card", profileImage = null }: Props) {
  const images = (imageManifest as Record<string, ManifestImage[]>)[slug] ?? [];
  const cover = images[0];
  if (!profileImage && !cover) return <div className={`plant-cover plant-cover-${variant}`} role="img" aria-label={`No photograph available for ${name}`}><span>PHOTO ARCHIVE PENDING</span></div>;
  const source = profileImage?.url ?? cover?.localPath?.replace(/^\/public\//, "/") ?? cover?.imageUrl ?? "";
  const creator = profileImage?.creator || cover?.artist || "Creator not listed";
  const license = profileImage?.licenseName || cover?.license || "License not listed";

  return <figure className={`plant-cover plant-cover-${variant}`}>
    <Image src={source} alt={profileImage?.caption || `${name} (${scientificName})`} fill sizes={variant === "card" ? "(max-width: 720px) 90vw, (max-width: 1200px) 45vw, 30vw" : "(max-width: 720px) 90vw, 330px"} priority={variant === "detail"} unoptimized={!!profileImage} />
    <figcaption><span>{creator} · {profileImage ? <a href={profileImage.licenseUrl || profileImage.sourceUrl || "#"} target="_blank" rel="noreferrer">{license}</a> : license}</span>{profileImage?.sourceUrl && <a href={profileImage.sourceUrl} target="_blank" rel="noreferrer">SOURCE ↗</a>}</figcaption>
  </figure>;
}

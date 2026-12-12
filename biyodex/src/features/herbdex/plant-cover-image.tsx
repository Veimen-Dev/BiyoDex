import Image from "next/image";
import imageManifest from "@/features/herbdex/plant-images.json";

type ManifestImage = { title: string; imageUrl: string; localPath?: string; artist: string; license: string };
type Props = { slug: string; name: string; scientificName: string; variant?: "card" | "detail"; profileImageUrl?: string | null };

export function PlantCoverImage({ slug, name, scientificName, variant = "card", profileImageUrl }: Props) {
  if (profileImageUrl) return <figure className={`plant-cover plant-cover-${variant}`}><img src={profileImageUrl} alt={`${name} (${scientificName})`} loading={variant === "detail" ? "eager" : "lazy"} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}/><figcaption><span>ADMIN UPLOADED · SPECIES PROFILE</span></figcaption></figure>;
  const images = (imageManifest as Record<string, ManifestImage[]>)[slug] ?? [];
  const cover = images[0];
  if (!cover) return <div className={`plant-cover plant-cover-${variant}`} role="img" aria-label={`No photograph available for ${name}`}><span>PHOTO ARCHIVE PENDING</span></div>;
  const source = cover.localPath?.replace(/^\/public\//, "/") ?? cover.imageUrl;

  return <figure className={`plant-cover plant-cover-${variant}`}>
    <Image src={source} alt={`${name} (${scientificName})`} fill sizes={variant === "card" ? "(max-width: 720px) 90vw, (max-width: 1200px) 45vw, 30vw" : "(max-width: 720px) 90vw, 330px"} priority={variant === "detail"} />
    <figcaption><span>{cover.artist} · {cover.license}</span></figcaption>
  </figure>;
}

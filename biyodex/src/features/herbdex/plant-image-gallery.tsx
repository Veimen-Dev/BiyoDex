"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { PlantCoverImage } from "@/features/herbdex/plant-cover-image";
import imageManifest from "@/features/herbdex/plant-images.json";
import type { DatabasePlantImage } from "@/lib/biodiversity";

type PlantImage = { title: string; imageUrl: string; localPath?: string; sourceUrl: string; artist: string; license: string; licenseUrl: string; description?: string };

type GalleryProps = { slug: string; name: string; scientificName: string; taxonomicConflict?: boolean; databaseImages?: DatabasePlantImage[] };

export function PlantImageGallery(props: GalleryProps) {
  return <PlantImageGalleryContent key={props.slug} {...props}/>;
}

function PlantImageGalleryContent({ slug, name, scientificName, taxonomicConflict = false, databaseImages = [] }: GalleryProps) {
  const pinnedImages = (imageManifest as Record<string, PlantImage[]>)[slug] ?? [];
  const [selected, setSelected] = useState(0);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const dbImages: PlantImage[] = databaseImages.map((item) => ({ title: item.caption || `${name} photo`, imageUrl: item.url, sourceUrl: item.sourceUrl || item.url, artist: item.creator || "Creator not listed", license: item.licenseName || "License not listed", licenseUrl: item.licenseUrl || item.sourceUrl || item.url, description: item.caption || `${name} (${scientificName})` }));
  const allImages = [...pinnedImages, ...dbImages];
  const images = allImages.filter((item) => !failedUrls.includes(item.imageUrl));
  const imageIndex = Math.min(selected, images.length - 1);

  const image = images[imageIndex];
  return <section className="plant-gallery reference-section" aria-label={`${name} image gallery`}>
    <div className="section-heading"><div><h2>Plant image album</h2><p>Selected reference photos with creator and license attribution.</p></div><span className="section-index">{images.length.toString().padStart(2, "0")} IMAGES</span></div>
    {image ? <div className="plant-gallery-layout">
      <figure className="plant-gallery-feature">
        <img src={image.localPath?.replace(/^\/public\//, "/") || image.imageUrl} alt={image.description || `${name} (${scientificName})`} onError={() => setFailedUrls((current) => [...current, image.imageUrl])} />
        <figcaption><strong>{image.title}</strong><span>Creator: {image.artist} · <a href={image.licenseUrl} target="_blank" rel="noreferrer">{image.license}</a></span><a href={image.sourceUrl} target="_blank" rel="noreferrer">View source and full attribution ↗</a><small>Species reference image; this is not evidence of Philippine occurrence.</small></figcaption>
      </figure>
      <div className="plant-gallery-rail" aria-label="Choose a plant photograph">{images.map((item, index) => <button type="button" key={item.imageUrl} className={`plant-gallery-thumb${imageIndex === index ? " is-selected" : ""}`} onClick={() => setSelected(index)} aria-pressed={imageIndex === index} aria-label={`Show image ${index + 1}: ${item.title}`}><img src={item.localPath?.replace(/^\/public\//, "/") || item.imageUrl} alt="" loading="lazy" onError={() => setFailedUrls((current) => [...current, item.imageUrl])}/><span>{String(index + 1).padStart(2, "0")}</span></button>)}</div>
    </div> : <div className="plant-gallery-empty"><PlantCoverImage slug={slug} name={name} scientificName={scientificName}/><div><strong>Plant photo album</strong><p>Reference photos are shown with source and license information when available.</p></div></div>}
    {taxonomicConflict && <p className="plant-gallery-taxonomy-note">Taxonomic identity is unresolved in this profile; some archive images may reflect alternate names currently under review.</p>}
  </section>;
}

import { neon } from "@neondatabase/serverless";
const sql=neon(process.env.DATABASE_URL);
try {
 const rows=await sql`SELECT s.slug,s."commonName" AS name,s."scientificName",COALESCE(f.name,'Unknown family') AS family,s.description,s."ecologyNote",s."originStatus"::text AS "originStatus",s."originNote",s."taxonomyStatus"::text AS "taxonomyStatus",s.verification::text AS verification,mp."dohEndorsed" AS "dohEndorsed",mp.summary AS "medicinalSummary",mp."partsUsed" AS "partsUsed",COALESCE((SELECT json_agg(json_build_object('url',i.url,'caption',i.caption,'creator',i.creator,'licenseName',i."licenseName",'licenseUrl',i."licenseUrl",'sourceUrl',i."sourceUrl")) FROM "Image" i WHERE i."speciesId"=s.id AND i."displayAllowed"=true),'[]'::json) AS "databaseImages" FROM "Species" s LEFT JOIN "Family" f ON f.id=s."familyId" LEFT JOIN "MedicinalProfile" mp ON mp."speciesId"=s.id WHERE s.slug='sambong'`;
 console.log("combined image profile query OK",rows.length);
} catch(e) { console.error(e.message,e.position); }

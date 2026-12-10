ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageUrl" text;
ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageCaption" text;
ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageCreator" text;
ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageLicenseName" text;
ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageLicenseUrl" text;
ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageSourceUrl" text;

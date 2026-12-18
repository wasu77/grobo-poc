import "server-only";
import { randomUUID } from "node:crypto";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Magazyn zdjęć zgodny z S3 (region UE). Bez konfiguracji zdjęcia są wyłączone.

export function isStorageEnabled() {
  return Boolean(
    process.env.S3_BUCKET &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY,
  );
}

let client: S3Client | null = null;
function s3() {
  client ??= new S3Client({
    region: process.env.S3_REGION || "eu-central-1",
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: Boolean(process.env.S3_ENDPOINT),
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID!,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
    },
  });
  return client;
}

/** Zapisuje zdjęcie bez zmian (bez retuszu) i zwraca klucz obiektu. */
export async function uploadGravePhoto(file: File): Promise<string> {
  const key = `graves/${randomUUID()}.jpg`;
  await s3().send(
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET!,
      Key: key,
      Body: Buffer.from(await file.arrayBuffer()),
      ContentType: "image/jpeg",
    }),
  );
  return key;
}

/** Krótkotrwały podpisany link do podglądu w panelu właściciela. */
export async function getPhotoUrl(key: string): Promise<string | null> {
  if (!isStorageEnabled()) return null;
  return getSignedUrl(
    s3(),
    new GetObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: key }),
    { expiresIn: 600 },
  );
}

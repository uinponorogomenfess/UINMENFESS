import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";

export interface UploadImageResult {
  url: string;
  key: string;
}

function getStorageProvider(): "supabase" | "s3" | "local" {
  const configured = (process.env.STORAGE_PROVIDER || "").toLowerCase().trim();
  if (configured === "supabase" || configured === "s3" || configured === "local") {
    return configured;
  }

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return "supabase";
  }
  if (
    process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
  ) {
    return "s3";
  }
  return "local";
}

async function uploadToSupabase(
  buffer: Buffer,
  objectKey: string
): Promise<UploadImageResult> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "fess-images";

  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      "SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi untuk STORAGE_PROVIDER=supabase."
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabase.storage
    .from(bucket)
    .upload(objectKey, buffer, {
      contentType: "image/png",
      cacheControl: "31536000",
      upsert: true,
    });

  if (error) {
    throw new Error(`Gagal mengunggah gambar ke Supabase Storage: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(objectKey);
  return {
    url: data.publicUrl,
    key: objectKey,
  };
}

async function uploadToS3(
  buffer: Buffer,
  objectKey: string
): Promise<UploadImageResult> {
  const region = process.env.S3_REGION || "ap-southeast-1";
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  const endpoint = process.env.S3_ENDPOINT || undefined;

  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "S3_BUCKET, S3_ACCESS_KEY_ID, dan S3_SECRET_ACCESS_KEY wajib diisi untuk STORAGE_PROVIDER=s3."
    );
  }

  const s3 = new S3Client({
    region,
    endpoint: endpoint || undefined,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      Body: buffer,
      ContentType: "image/png",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  const publicBase = process.env.S3_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  const url = publicBase
    ? `${publicBase}/${objectKey}`
    : `https://${bucket}.s3.${region}.amazonaws.com/${objectKey}`;

  return {
    url,
    key: objectKey,
  };
}

async function uploadToLocalDev(
  buffer: Buffer,
  objectKey: string
): Promise<UploadImageResult> {
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const fullFilePath = path.join(uploadsDir, objectKey);
  await fs.mkdir(path.dirname(fullFilePath), { recursive: true });
  await fs.writeFile(fullFilePath, buffer);

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  return {
    url: `${appUrl}/uploads/${objectKey}`,
    key: objectKey,
  };
}

/**
 * Mengunggah gambar PNG hasil render slide ke storage publik (Supabase Storage / S3 / Local Dev)
 */
export async function uploadRenderedFessImage(params: {
  buffer: Buffer;
  ticketCode: string;
  slideIndex: number;
}): Promise<UploadImageResult> {
  const sanitizedTicket = params.ticketCode
    .replace(/[^A-Z0-9-]/gi, "")
    .toLowerCase();
  const timestamp = Date.now();
  const objectKey = `fess/${sanitizedTicket}-slide-${params.slideIndex + 1}-${timestamp}.png`;

  const provider = getStorageProvider();

  if (provider === "supabase") {
    return uploadToSupabase(params.buffer, objectKey);
  }
  if (provider === "s3") {
    return uploadToS3(params.buffer, objectKey);
  }

  console.warn(
    "[Storage] Menggunakan fallback local (/public/uploads). Untuk auto-post Instagram Graph API di produksi, gunakan Supabase Storage atau S3 agar URL gambar dapat diakses secara publik melalui HTTPS."
  );
  return uploadToLocalDev(params.buffer, objectKey);
}

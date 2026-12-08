const GRAPH_API_VERSION = process.env.IG_GRAPH_API_VERSION || "v21.0";

function getGraphApiBase(accessToken: string): string {
  // Token dari "Instagram API with Instagram Login" diawali "IG" dan memakai graph.instagram.com
  // Token dari "Facebook Login for Business" diawali "EAA" dan memakai graph.facebook.com
  const host = accessToken.startsWith("IG")
    ? "https://graph.instagram.com"
    : "https://graph.facebook.com";
  return `${host}/${GRAPH_API_VERSION}`;
}

interface GraphApiErrorResponse {
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
  };
}

export interface InstagramPublishResult {
  mediaId: string;
  permalink: string;
}

function getInstagramCredentials(): { igUserId: string; accessToken: string } {
  const igUserId = process.env.IG_USER_ID;
  const accessToken = process.env.IG_ACCESS_TOKEN;

  if (!igUserId || !accessToken) {
    throw new Error(
      "Kredensial Instagram Graph API (IG_USER_ID dan IG_ACCESS_TOKEN) belum dikonfigurasi."
    );
  }

  return { igUserId, accessToken };
}

async function graphPost<T>(
  endpointPath: string,
  params: Record<string, string>
): Promise<T> {
  const baseUrl = getGraphApiBase(params.access_token || "");
  const url = `${baseUrl}${endpointPath}`;
  const body = new URLSearchParams(params);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  const data = (await response.json()) as T & GraphApiErrorResponse;
  if (!response.ok || data.error) {
    const msg =
      data.error?.message || `Instagram Graph API error (HTTP ${response.status})`;
    throw new Error(msg);
  }

  return data;
}

async function graphGet<T>(
  endpointPath: string,
  params: Record<string, string>
): Promise<T> {
  const baseUrl = getGraphApiBase(params.access_token || "");
  const query = new URLSearchParams(params).toString();
  const url = `${baseUrl}${endpointPath}?${query}`;

  const response = await fetch(url, {
    method: "GET",
  });

  const data = (await response.json()) as T & GraphApiErrorResponse;
  if (!response.ok || data.error) {
    const msg =
      data.error?.message || `Instagram Graph API GET error (HTTP ${response.status})`;
    throw new Error(msg);
  }

  return data;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Menunggu container media Instagram selesai diproses sebelum dipublish.
 */
async function waitForContainerReady(
  containerId: string,
  accessToken: string,
  maxAttempts = 10
): Promise<void> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const status = await graphGet<{ status_code?: string; status?: string }>(
      `/${containerId}`,
      {
        fields: "status_code,status",
        access_token: accessToken,
      }
    );

    if (status.status_code === "FINISHED") {
      return;
    }

    if (status.status_code === "ERROR" || status.status_code === "EXPIRED") {
      throw new Error(
        `Container media Instagram gagal diproses (${status.status_code}: ${status.status ?? "unknown"})`
      );
    }

    await sleep(2000);
  }
}

export function buildInstagramCaption(params: {
  slides: string[];
  caption?: string | null;
  fromText?: string | null;
  toText?: string | null;
  category?: string;
}): string {
  const customCaption = params.caption?.trim();
  if (customCaption) {
    return customCaption;
  }

  const combinedSlides = params.slides
    .map((s) => s.trim())
    .filter(Boolean)
    .join("\n\n");

  const lines: string[] = [];
  if (combinedSlides) {
    lines.push(combinedSlides);
  }

  const metaParts: string[] = [];
  if (params.toText?.trim()) metaParts.push(`To: ${params.toText.trim()}`);
  if (params.fromText?.trim()) metaParts.push(`From: ${params.fromText.trim()}`);
  if (metaParts.length > 0) {
    lines.push(metaParts.join(" • "));
  }

  lines.push("");
  lines.push("#menfess #uinpomenfess");

  return lines.join("\n").trim();
}

/**
 * Mempublikasikan 1 gambar atau Carousel (2-5 gambar) ke akun Instagram @uinpomenfess.
 */
export async function publishFessToInstagram(params: {
  imageUrls: string[];
  caption: string;
}): Promise<InstagramPublishResult> {
  if (params.imageUrls.length === 0) {
    throw new Error("Tidak ada URL gambar untuk dipublikasikan ke Instagram.");
  }

  const { igUserId, accessToken } = getInstagramCredentials();
  let creationId: string;

  if (params.imageUrls.length === 1) {
    // Single image post
    const container = await graphPost<{ id: string }>(`/${igUserId}/media`, {
      image_url: params.imageUrls[0],
      caption: params.caption,
      access_token: accessToken,
    });
    creationId = container.id;
    await waitForContainerReady(creationId, accessToken);
  } else {
    // Multi-slide Carousel post
    const childIds: string[] = [];
    for (const imageUrl of params.imageUrls) {
      const child = await graphPost<{ id: string }>(`/${igUserId}/media`, {
        image_url: imageUrl,
        is_carousel_item: "true",
        access_token: accessToken,
      });
      childIds.push(child.id);
    }

    // Pastikan seluruh child container siap
    for (const childId of childIds) {
      await waitForContainerReady(childId, accessToken);
    }

    // Buat parent carousel container
    const parent = await graphPost<{ id: string }>(`/${igUserId}/media`, {
      media_type: "CAROUSEL",
      children: childIds.join(","),
      caption: params.caption,
      access_token: accessToken,
    });
    creationId = parent.id;
    await waitForContainerReady(creationId, accessToken);
  }

  // Publish container ke feed Instagram
  const published = await graphPost<{ id: string }>(
    `/${igUserId}/media_publish`,
    {
      creation_id: creationId,
      access_token: accessToken,
    }
  );

  // Ambil permalink resmi postingan Instagram
  let permalink = `https://www.instagram.com/uinpomenfess/`;
  try {
    const mediaInfo = await graphGet<{ permalink?: string }>(
      `/${published.id}`,
      {
        fields: "permalink",
        access_token: accessToken,
      }
    );
    if (mediaInfo.permalink) {
      permalink = mediaInfo.permalink;
    }
  } catch (err) {
    console.warn("[Instagram] Gagal mengambil permalink, menggunakan fallback:", err);
  }

  return {
    mediaId: published.id,
    permalink,
  };
}

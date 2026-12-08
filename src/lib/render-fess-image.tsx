import { ImageResponse } from "@vercel/og";
import { promises as fs } from "fs";
import path from "path";
import type { AutoTheme } from "./types";
import { UinpoLogoMark } from "@/components/UinpoLogoMark";

export interface RenderSlideInput {
  text: string;
  slideIndex: number; // 0-based
  totalSlides: number;
  category: string;
  fromText?: string | null;
  toText?: string | null;
  theme: AutoTheme;
}

interface LoadedFont {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 600 | 700 | 800;
  style: "normal";
}

let cachedFonts: LoadedFont[] | null = null;

async function readFontBuffer(relativePath: string): Promise<ArrayBuffer | null> {
  try {
    const fullPath = path.join(process.cwd(), relativePath);
    const buf = await fs.readFile(fullPath);
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  } catch {
    return null;
  }
}

async function loadFonts(): Promise<LoadedFont[]> {
  if (cachedFonts) return cachedFonts;

  const base = "node_modules/@fontsource/plus-jakarta-sans/files";
  const candidates: Array<{ file: string; weight: 400 | 600 | 700 | 800 }> = [
    { file: "plus-jakarta-sans-latin-400-normal.woff", weight: 400 },
    { file: "plus-jakarta-sans-latin-600-normal.woff", weight: 600 },
    { file: "plus-jakarta-sans-latin-700-normal.woff", weight: 700 },
    { file: "plus-jakarta-sans-latin-800-normal.woff", weight: 800 },
  ];

  const loaded: LoadedFont[] = [];
  for (const item of candidates) {
    const data = await readFontBuffer(`${base}/${item.file}`);
    if (data) {
      loaded.push({
        name: "Plus Jakarta Sans",
        data,
        weight: item.weight,
        style: "normal",
      });
    }
  }

  cachedFonts = loaded;
  return loaded;
}

function getDynamicFontSize(text: string): {
  fontSize: number;
  lineHeight: number;
} {
  const len = text.trim().length;
  const lineBreaks = (text.match(/\n/g) || []).length;
  const effectiveLen = len + lineBreaks * 35;

  if (effectiveLen <= 70) return { fontSize: 54, lineHeight: 1.3 };
  if (effectiveLen <= 140) return { fontSize: 44, lineHeight: 1.38 };
  if (effectiveLen <= 240) return { fontSize: 38, lineHeight: 1.44 };
  if (effectiveLen <= 330) return { fontSize: 33, lineHeight: 1.48 };
  return { fontSize: 30, lineHeight: 1.5 };
}

/**
 * Render satu slide fess menjadi PNG 1080x1350px (rasio 4:5 Instagram Portrait)
 * menggunakan Satori via @vercel/og ImageResponse dengan tema selang-seling HITAM / PUTIH
 * dan logo resmi UINPO MENFESS (tanpa kode tiket).
 */
export async function renderFessSlideToPng(
  input: RenderSlideInput
): Promise<Buffer> {
  const fonts = await loadFonts();
  const isDark = input.theme === "HITAM";
  const { fontSize, lineHeight } = getDynamicFontSize(input.text);
  const hasFromTo = Boolean(input.fromText?.trim() || input.toText?.trim());

  const outerBg = isDark ? "#0B0D12" : "#F3F5F9";
  const cardBg = isDark ? "#141821" : "#FFFFFF";
  const cardBorder = isDark
    ? "2px solid rgba(255, 255, 255, 0.12)"
    : "2px solid #E2E8F0";
  const textColor = isDark ? "#FFFFFF" : "#0B1220";
  const mutedColor = isDark ? "#94A3B8" : "#64748B";
  const brandColor = isDark ? "#FFFFFF" : "#08275E";
  const accentColor = isDark ? "#FFC20E" : "#08275E";
  const pillBg = isDark
    ? "rgba(255, 194, 14, 0.16)"
    : "rgba(8, 39, 94, 0.08)";
  const fromToBg = isDark ? "rgba(255, 255, 255, 0.05)" : "#F8FAFC";
  const fromToBorder = isDark
    ? "1.5px solid rgba(255, 255, 255, 0.10)"
    : "1.5px solid #E2E8F0";

  const imageResponse = new ImageResponse(
    (
      <div
        style={{
          width: "1080px",
          height: "1350px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 68px 62px 68px",
          backgroundColor: outerBg,
          fontFamily:
            fonts.length > 0 ? '"Plus Jakarta Sans", sans-serif' : "sans-serif",
          position: "relative",
        }}
      >
        {/* Subtle brand accent radial glow */}
        <div
          style={{
            position: "absolute",
            top: "-100px",
            right: "-100px",
            width: "460px",
            height: "460px",
            borderRadius: "999px",
            background: isDark
              ? "radial-gradient(circle, rgba(255,194,14,0.14) 0%, rgba(255,194,14,0) 70%)"
              : "radial-gradient(circle, rgba(8,39,94,0.08) 0%, rgba(8,39,94,0) 70%)",
            display: "flex",
          }}
        />

        {/* Top Bar: Official Logo + Brand Handle + Optional Slide Counter (NO TICKET) */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
            }}
          >
            <div
              style={{
                width: "74px",
                height: "74px",
                borderRadius: "20px",
                backgroundColor: isDark
                  ? "rgba(255, 255, 255, 0.06)"
                  : "#FFFFFF",
                border: isDark
                  ? "2px solid rgba(255, 255, 255, 0.15)"
                  : "2px solid #E2E8F0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <UinpoLogoMark size={54} variant={isDark ? "dark" : "light"} />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "30px",
                  fontWeight: 800,
                  color: brandColor,
                  letterSpacing: "-0.02em",
                }}
              >
                @uinpomenfess
              </span>
              <span
                style={{
                  fontSize: "19px",
                  fontWeight: 600,
                  color: mutedColor,
                }}
              >
                UIN Ponorogo • Anonim
              </span>
            </div>
          </div>

          {input.totalSlides > 1 && (
            <div
              style={{
                display: "flex",
                padding: "10px 24px",
                borderRadius: "999px",
                backgroundColor: isDark ? "#FFC20E" : "#08275E",
                color: isDark ? "#0B0D12" : "#FFFFFF",
                fontSize: "22px",
                fontWeight: 800,
              }}
            >
              {input.slideIndex + 1}/{input.totalSlides}
            </div>
          )}
        </div>

        {/* Main Message Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flexGrow: 1,
            marginTop: "44px",
            marginBottom: "44px",
            padding: "56px 56px 50px 56px",
            borderRadius: "42px",
            backgroundColor: cardBg,
            border: cardBorder,
            boxShadow: isDark
              ? "0 30px 70px rgba(0, 0, 0, 0.45)"
              : "0 24px 60px rgba(15, 23, 42, 0.07)",
          }}
        >
          {/* Card Header: Category + From/To */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "22px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 24px",
                  borderRadius: "999px",
                  backgroundColor: pillBg,
                  color: accentColor,
                  fontSize: "22px",
                  fontWeight: 700,
                }}
              >
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "999px",
                    backgroundColor: "#FFC20E",
                  }}
                />
                <span>{input.category}</span>
              </div>

              <span
                style={{
                  fontSize: "19px",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: mutedColor,
                }}
              >
                UINPO MENFESS
              </span>
            </div>

            {hasFromTo && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  padding: "20px 26px",
                  borderRadius: "20px",
                  backgroundColor: fromToBg,
                  border: fromToBorder,
                }}
              >
                {input.toText?.trim() && (
                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      fontSize: "24px",
                      color: textColor,
                    }}
                  >
                    <span style={{ fontWeight: 800, color: accentColor }}>
                      To:
                    </span>
                    <span style={{ fontWeight: 600 }}>{input.toText.trim()}</span>
                  </div>
                )}
                {input.fromText?.trim() && (
                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      fontSize: "24px",
                      color: textColor,
                    }}
                  >
                    <span style={{ fontWeight: 800, color: accentColor }}>
                      From:
                    </span>
                    <span style={{ fontWeight: 600 }}>
                      {input.fromText.trim()}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Card Body Text */}
          <div
            style={{
              display: "flex",
              flexGrow: 1,
              alignItems: "center",
              paddingTop: "30px",
              paddingBottom: "30px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: `${fontSize}px`,
                lineHeight,
                fontWeight: 600,
                color: textColor,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                width: "100%",
              }}
            >
              {input.text}
            </div>
          </div>

          {/* Card Footer Hint */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "22px",
              borderTop: isDark
                ? "1.5px solid rgba(255,255,255,0.10)"
                : "1.5px solid #F1F5F9",
            }}
          >
            <span
              style={{
                fontSize: "20px",
                fontWeight: 600,
                color: mutedColor,
              }}
            >
              Menfess Anonim
            </span>
            {input.totalSlides > 1 && input.slideIndex < input.totalSlides - 1 ? (
              <span
                style={{
                  fontSize: "21px",
                  fontWeight: 800,
                  color: accentColor,
                }}
              >
                Geser &gt;&gt;
              </span>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "20px",
                  fontWeight: 800,
                  color: accentColor,
                }}
              >
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "999px",
                    backgroundColor: "#FFC20E",
                  }}
                />
                <span>UIN Ponorogo</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Caption Branding */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <span
            style={{
              fontSize: "21px",
              fontWeight: 600,
              color: mutedColor,
            }}
          >
            #menfess #uinpomenfess
          </span>
          <span
            style={{
              fontSize: "21px",
              fontWeight: 800,
              color: brandColor,
            }}
          >
            Tanpa nama • Tanpa jejak
          </span>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
      fonts: fonts.length > 0 ? fonts : undefined,
    }
  );

  const arrayBuffer = await imageResponse.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

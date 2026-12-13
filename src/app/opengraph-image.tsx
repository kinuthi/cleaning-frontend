import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/config";

export const alt = `${SITE_NAME} – cleaners, laundromats, machines and supplies near you`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CHIPS = ["Cleaning companies", "Laundromats", "Mama fua & stewards", "Machines & supplies", "Repairs"];

/** Default share image for every page that has no photo of its own. */
export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/logo-mark.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: "white",
          background: "linear-gradient(160deg, #011550 0%, #0a2a7a 60%, #12389a 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={88} height={88} alt="" style={{ borderRadius: 20, background: "white" }} />
          <div style={{ fontSize: 40, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.1, maxWidth: 1060 }}>
            Cleaners, laundromats, machines and supplies near you
          </div>
          <div style={{ fontSize: 30, color: "#c7d2fe" }}>Book and pay by M-Pesa or card, across Kenya.</div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {CHIPS.map((c) => (
            <div
              key={c}
              style={{
                display: "flex",
                padding: "10px 22px",
                borderRadius: 999,
                fontSize: 24,
                background: c === CHIPS[0] ? "#fd7609" : "rgba(255,255,255,0.12)",
                color: c === CHIPS[0] ? "#011550" : "white",
              }}
            >
              {c}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}

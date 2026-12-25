import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

function getExpectedPin(): string | undefined {
  const variableName: keyof NodeJS.ProcessEnv = "APP_ACCESS_PIN";
  return process.env[variableName];
}

export async function POST(request: Request) {
  const expectedPin = getExpectedPin();
  if (!expectedPin) {
    return NextResponse.json(
      { valid: false, error: "PIN aplikasi belum dikonfigurasi di server." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { valid: false, error: "Permintaan PIN tidak valid." },
      { status: 400 },
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("pin" in body) ||
    typeof body.pin !== "string" ||
    body.pin.length === 0
  ) {
    return NextResponse.json(
      { valid: false, error: "Masukkan PIN yang valid." },
      { status: 400 },
    );
  }

  const submittedDigest = createHash("sha256").update(body.pin).digest();
  const expectedDigest = createHash("sha256").update(expectedPin).digest();
  const valid = timingSafeEqual(submittedDigest, expectedDigest);

  return NextResponse.json(
    valid
      ? { valid: true }
      : { valid: false, error: "PIN tidak sesuai." },
    { status: valid ? 200 : 401 },
  );
}

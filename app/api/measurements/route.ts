import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { getSavedMeasurementProfile, upsertSavedMeasurementProfile } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const queryEmail = searchParams.get("email");
    const queryPhone = searchParams.get("phone");

    let clerkId: string | null = null;
    let clerkEmail: string | null = null;
    let clerkPhone: string | null = null;

    try {
      const session = auth();
      clerkId = session?.userId || null;
      if (clerkId && !queryEmail && !queryPhone) {
        const user = await currentUser();
        clerkEmail = user?.primaryEmailAddress?.emailAddress || null;
        clerkPhone = user?.primaryPhoneNumber?.phoneNumber || null;
      }
    } catch {
      // Allow anonymous lookup via phone/email without Clerk session
    }

    const result = await getSavedMeasurementProfile({
      clerkId: queryEmail || queryPhone ? null : clerkId,
      email: queryEmail || clerkEmail,
      phone: queryPhone || clerkPhone,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { found: false, error: err.message || "Failed to load saved measurements" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    let clerkId: string | null = null;
    let clerkEmail: string | null = null;
    let clerkName: string | null = null;

    try {
      const session = auth();
      clerkId = session?.userId || null;
      if (clerkId) {
        const user = await currentUser();
        clerkEmail = user?.primaryEmailAddress?.emailAddress || null;
        clerkName = user?.fullName || user?.firstName || null;
      }
    } catch {
      // Allow saving guest fit profile keyed by phone/email
    }

    const saved = await upsertSavedMeasurementProfile({
      clerkId,
      email: body.email || clerkEmail,
      phone: body.phone,
      name: body.name || clerkName,
      measurements: body.measurements,
      verifiedBy: body.verifiedBy,
    });

    if (!saved) {
      return NextResponse.json(
        { error: "Provide at least one body measurement and contact phone, email, or signed-in account." },
        { status: 400 }
      );
    }

    return NextResponse.json({ saved: true, profile: saved }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to save measurements" },
      { status: 500 }
    );
  }
}

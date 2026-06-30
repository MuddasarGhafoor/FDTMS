// app/api/provider/deliver/route.js
import { getCurrentUser } from "@/lib/auth";
import { runQuery } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "provider") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { assignmentId } = await request.json();

  if (!assignmentId) {
    return NextResponse.json({ error: "Missing assignmentId" }, { status: 400 });
  }

  try {
    await runQuery(
      `
      UPDATE aidassignment
      SET status = 'PendingConfirmation',
          delivered_at = CURRENT_TIMESTAMP
      WHERE id = $1 
        AND provider_id = (
          SELECT pr.id 
          FROM provider pr 
          INNER JOIN person p ON pr.person_id = p.id 
          WHERE p.id = $2
        )
      `,
      [assignmentId, user.id]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delivery confirmation failed:", error);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}
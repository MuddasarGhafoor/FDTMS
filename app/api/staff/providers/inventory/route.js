// app/api/staff/providers/inventory/route.js
import { runQuery } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "staff") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const providerId = searchParams.get("providerId");
  const requestId = searchParams.get("requestId");

  if (!providerId || !requestId) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  const query = `
    SELECT 
      a.name AS aid_name,
      a.unit,
      i.available_quantity
    FROM inventory i
    INNER JOIN aid a ON i.aid_id = a.id
    INNER JOIN needdetail nd ON nd.aid_id = i.aid_id
    WHERE i.provider_id = $1
      AND nd.victim_need_id = $2
    ORDER BY a.name
  `;

  try {
    const rows = await runQuery(query, [
      Number(providerId),
      Number(requestId)
    ]);

    return NextResponse.json(rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch inventory" }, { status: 500 });
  }
}
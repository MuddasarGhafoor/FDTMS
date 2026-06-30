// app/api/provider/cancel/route.js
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
    const assignmentRows = await runQuery(
      `
      SELECT aa.victim_need_id, nd.aid_id, nd.quantity
      FROM aidassignment aa
      INNER JOIN victimneed vn ON aa.victim_need_id = vn.id
      INNER JOIN needdetail nd ON vn.id = nd.victim_need_id
      WHERE aa.id = $1
        AND aa.provider_id = (SELECT id FROM provider WHERE person_id = $2)
      `,
      [assignmentId, user.id]
    );

    if (assignmentRows.length === 0) {
      return NextResponse.json({ error: "Assignment not found or not yours" }, { status: 404 });
    }

    const victimNeedId = assignmentRows[0].victim_need_id;

    await runQuery("BEGIN");

    for (const item of assignmentRows) {
      await runQuery(
        `
        UPDATE inventory
        SET available_quantity = available_quantity + $1,
            last_updated = CURRENT_TIMESTAMP
        WHERE provider_id = (SELECT id FROM provider WHERE person_id = $2)
          AND aid_id = $3
        `,
        [item.quantity, user.id, item.aid_id]
      );
    }

    await runQuery(
      `UPDATE aidassignment SET status = 'Cancelled' WHERE id = $1`,
      [assignmentId]
    );

    await runQuery(
      `UPDATE victimneed SET status = 'Pending' WHERE id = $1`,
      [victimNeedId]
    );

    await runQuery("COMMIT");

    return NextResponse.json({ success: true });
  } catch (error) {
    await runQuery("ROLLBACK").catch(() => {}); // best effort
    console.error("Cancel assignment failed:", error);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}
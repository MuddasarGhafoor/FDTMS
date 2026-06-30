// app/api/auth/users/route.js
import { NextResponse } from "next/server";
import { runQuery } from "@/lib/db";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const role = searchParams.get("role");

  if (!role) return NextResponse.json({ error: "Role is required" }, { status: 400 });

  const validRoles = ["Admin", "Staff", "Victim", "Provider"];
  if (!validRoles.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  try {
    let tableJoin = "";
    let statusSelect = "NULL AS status";

    if (role === "Admin") tableJoin = 'JOIN admin a ON p.id = a.person_id';
    else if (role === "Staff") {
      tableJoin = 'JOIN staff s ON p.id = s.person_id';
      statusSelect = "s.status";
    } else if (role === "Victim") {
      tableJoin = 'JOIN victim v ON p.id = v.person_id';
      statusSelect = "v.status";
    } else if (role === "Provider") {
      tableJoin = 'JOIN provider pr ON p.id = pr.person_id';
      statusSelect = "pr.status";
    }

    const query = `
      SELECT p.id, p.username, p.password, p.fname, p.lname, ${statusSelect}
      FROM person p ${tableJoin}
      WHERE p.role = $1
      ORDER BY p.fname, p.lname
    `;

    const users = await runQuery(query, [role]);
    return NextResponse.json({ users });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
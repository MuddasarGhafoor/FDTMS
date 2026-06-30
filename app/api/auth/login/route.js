// app/api/auth/login/route.js
import { NextResponse } from "next/server";
import { runQuery } from "@/lib/db";
import { cookies } from "next/headers";

export async function POST(request) {
  const { username, password, role } = await request.json();

  if (!username || !password || !role) {
    return NextResponse.json(
      { error: "All fields are required" },
      { status: 400 }
    );
  }

  const validRoles = ["Admin", "Staff", "Victim", "Provider"];
  if (!validRoles.includes(role)) {
    return NextResponse.json(
      { error: "Invalid role" },
      { status: 400 }
    );
  }

  try {
    let tableJoin = "";
    let statusSelect = "NULL AS status";

    if (role === "Admin") {
      tableJoin = 'JOIN admin a ON p.id = a.person_id';
    } else if (role === "Staff") {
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
      SELECT 
        p.id, 
        p.username, 
        p.fname, 
        p.lname, 
        p.role, 
        p.email,
        ${statusSelect}
      FROM person p
      ${tableJoin}
      WHERE p.username = $1 AND p.password = $2
    `;

    const result = await runQuery(query, [username, password]);

    if (result.length === 0) {
      return NextResponse.json(
        { error: "Invalid username, password, or role" },
        { status: 401 }
      );
    }

    const user = result[0];

    const sessionRoleMap = {
      Admin: "admin",
      Staff: "staff",
      Victim: "victim",
      Provider: "provider",
    };

    const sessionRole =
      sessionRoleMap[user.role] || user.role.toLowerCase();

    const sessionData = {
      id: user.id,
      username: user.username,
      name:
        `${user.fname || ""} ${user.lname || ""}`.trim() ||
        user.username,
      role: sessionRole,
      email: user.email || null,
      status: user.status || null,
    };

    cookies().set("session", JSON.stringify(sessionData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60, // 1 hour
    });

    let message = "Login successful.";

    if (
      sessionRole !== "admin" &&
      ["Pending", "Rejected"].includes(user.status)
    ) {
      message = "Login successful. Your account is pending approval.";
    } else if (
      sessionRole === "staff" &&
      user.status === "Inactive"
    ) {
      message = "Login successful. Your account is currently inactive.";
    } else if (user.status === "Inactive") {
      message = "Login successful. Your account is inactive.";
    }

    return NextResponse.json({
      success: true,
      user: sessionData,
      message,
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Server error. Please try again later." },
      { status: 500 }
    );
  }
}
// app/api/auth/register/route.js
import { NextResponse } from "next/server";
import { runQuery } from "@/lib/db";
import { cookies } from "next/headers";

export async function POST(request) {
  const sessionCookie = cookies().get("session")?.value;
  let sessionUser = null;

  if (sessionCookie) {
    try {
      sessionUser = JSON.parse(sessionCookie);
    } catch (err) {
      sessionUser = null;
    }
  }

  const isPublic = !sessionUser;
  const isAdmin = sessionUser?.role === "admin";
  const isStaff = sessionUser?.role === "staff";

  const body = await request.json();
  const { role } = body;

  const allowedRoles = isPublic
    ? ["victim", "provider"]
    : isAdmin
      ? ["staff"]
      : isStaff
        ? ["victim"]
        : [];

  if (!role || !allowedRoles.includes(role.toLowerCase())) {
    return NextResponse.json(
      { error: "You are not authorized to register this role" },
      { status: 403 }
    );
  }

  const normalizedRole = role.toLowerCase();

  const {
    fName, lName, CNIC, gender, phone, email,
    address, street, city, username, password,
    family_members, damage_level,
    org_name, org_type, org_phone, org_email, org_address,
    department
  } = body;

  if (!fName || !CNIC || !gender || !username || !password) {
    return NextResponse.json({ error: "Missing required personal fields" }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters long" }, { status: 400 });
  }

  if (normalizedRole === "victim" && (!family_members || !damage_level)) {
    return NextResponse.json({ error: "Family members and damage level are required" }, { status: 400 });
  }
  if (normalizedRole === "provider" && (!org_name || !org_type)) {
    return NextResponse.json({ error: "Organization name and type are required" }, { status: 400 });
  }
  if (normalizedRole === "staff" && !department) {
    return NextResponse.json({ error: "Department is required" }, { status: 400 });
  }

  try {
    const personQuery = `
      INSERT INTO person (
        fname, lname, cnic, gender, phone, email,
        address, street, city, username, password, role
      )
      VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11, $12
      )
      RETURNING id
    `;

    const personResult = await runQuery(personQuery, [
      fName,
      lName || null,
      CNIC,
      gender,
      phone || null,
      email || null,
      address || null,
      street || null,
      city || null,
      username,
      password,
      normalizedRole === "victim" ? "Victim" :
      normalizedRole === "provider" ? "Provider" :
      normalizedRole === "staff" ? "Staff" : "Victim"
    ]);

    const personId = personResult[0].id;

    if (normalizedRole === "victim") {
      const registeredBy = isPublic ? null : sessionUser.id;

      await runQuery(`
        INSERT INTO victim (person_id, family_members, damage_level, registered_by, status)
        VALUES ($1, $2, $3, $4, 'Pending')
      `, [
        personId,
        parseInt(family_members),
        damage_level,
        registeredBy
      ]);

    } else if (normalizedRole === "provider") {
      await runQuery(`
        INSERT INTO provider (person_id, org_name, org_type, phone, email, address, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'Pending')
      `, [
        personId,
        org_name,
        org_type,
        org_phone || null,
        org_email || null,
        org_address || null
      ]);

    } else if (normalizedRole === "staff") {
      await runQuery(`
        INSERT INTO staff (person_id, department, status)
        VALUES ($1, $2, 'Active')
      `, [personId, department]);
    }

    const messages = {
      victim: isPublic
        ? "Registration successful! Your account is pending approval."
        : "Victim registered successfully. Account is pending approval.",
      provider: "Registration successful! Your account is pending approval.",
      staff: "Staff member added successfully. They can now log in."
    };

    return NextResponse.json({
      success: true,
      message: messages[normalizedRole]
    });

  } catch (error) {
    console.error("Registration failed:", error);

    if (error.code === '23505') {
      if (error.message.includes("cnic")) 
        return NextResponse.json({ error: "CNIC already registered" }, { status: 409 });
      if (error.message.includes("username")) 
        return NextResponse.json({ error: "Username already taken" }, { status: 409 });
      if (error.message.includes("email")) 
        return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
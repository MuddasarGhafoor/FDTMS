import { runQuery } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function getProfileByUserId(userId) {
  try {
    if (!userId) return null;

    const query = `
      SELECT 
        p.id,
        p.fname,
        p.lname,
        p.cnic,
        p.gender,
        p.phone,
        p.email,
        p.address,
        p.street,
        p.city,
        p.username,
        p.role,
        p.createdat,

        -- Staff
        s.department,
        s.status AS staff_status,

        -- Provider
        pr.org_name,
        pr.org_type,
        pr.phone AS provider_phone,
        pr.email AS provider_email,
        pr.address AS provider_address,
        pr.status AS provider_status,

        -- Victim
        v.family_members,
        v.damage_level,
        v.registered_by,
        v.status AS victim_status

      FROM person p
      LEFT JOIN staff s ON p.id = s.person_id
      LEFT JOIN provider pr ON p.id = pr.person_id
      LEFT JOIN victim v ON p.id = v.person_id
      LEFT JOIN admin a ON p.id = a.person_id
      WHERE p.id = $1
    `;

    const results = await runQuery(query, [userId]);
    const row = results[0];

    if (!row) return null;

    const roleLower = row.role?.toLowerCase();

    const profile = {
      person: {
        id: row.id,
        fName: row.fname || "",
        lName: row.lname || "",
        fullName: `${row.fname || ""} ${row.lname || ""}`.trim(),
        CNIC: row.cnic || "",
        Gender: row.gender || "",
        Phone: row.phone || null,
        Email: row.email || null,
        Address: row.address || null,
        Street: row.street || null,
        City: row.city || null,
        Username: row.username || "",
        Role: row.role || "",
        CreatedAt: row.createdat,
      },
      roleData: {}
    };

    if (roleLower === "staff") {
      profile.roleData = {
        department: row.department || null,
        status: row.staff_status || "Active"
      };
    } else if (roleLower === "provider") {
      profile.roleData = {
        org_name: row.org_name || null,
        org_type: row.org_type || null,
        phone: row.provider_phone || null,
        email: row.provider_email || null,
        address: row.provider_address || null,
        status: row.provider_status || "Pending"
      };
    } else if (roleLower === "victim") {
      profile.roleData = {
        family_members: row.family_members || null,
        damage_level: row.damage_level || null,
        registered_by: row.registered_by,
        status: row.victim_status || "Pending"
      };
    } else if (roleLower === "admin") {
      profile.roleData = {
        status: "Active"
      };
    }

    return profile;

  } catch (error) {
    console.error("Profile Error:", error);
    return null;
  }
}

export async function getProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  return getProfileByUserId(user.id);
}
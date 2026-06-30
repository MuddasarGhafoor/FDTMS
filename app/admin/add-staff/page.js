// app/admin/add-staff/page.js
import PortalLayout from "@/components/PortalLayout";
import RegisterForm from "@/components/auth/RegisterForm";

export default function AddStaffPage() {
  return (
    <PortalLayout requiredRole="admin">
      <RegisterForm 
        role="staff" 
        apiEndpoint="/api/auth/register" 
        successRedirect="/admin/staff"
        isPortalAdd={true}
      />
    </PortalLayout>
  );
}
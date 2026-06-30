// app/staff/add-victim/page.js
import PortalLayout from "@/components/PortalLayout";
import RegisterForm from "@/components/auth/RegisterForm";

export default function AddVictimPage() {
  return (
    <PortalLayout>
        <RegisterForm 
          role="victim"
          apiEndpoint="/api/auth/register"
          successRedirect="/staff/victims"
          isPortalAdd={true}
        />
    </PortalLayout>
  );
}
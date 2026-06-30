// app/(auth)/staff/login/page.js
import LoginForm from "@/components/auth/LoginForm";

export default function StaffLogin() {
  return <LoginForm role="staff" redirectTo="/staff/dashboard" />;
}
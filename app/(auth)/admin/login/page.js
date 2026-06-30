// app/(auth)/admin/login/page.js
import LoginForm from "@/components/auth/LoginForm";

export default function AdminLogin() {
  return <LoginForm role="admin" redirectTo="/admin/dashboard" />;
}
// app/(auth)/victim/login/page.js
import LoginForm from "@/components/auth/LoginForm";

export default function VictimLogin() {
  return <LoginForm role="victim" redirectTo="/victim/dashboard" />;
}
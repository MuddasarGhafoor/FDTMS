// app/(auth)/provider/login/page.js
import LoginForm from "@/components/auth/LoginForm";

export default function ProviderLogin() {
  return <LoginForm role="provider" redirectTo="/provider/dashboard" />;
}
import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";
export default function Login() {
  return <Suspense><LoginForm demoHint={!process.env.ADMIN_PASSWORD} /></Suspense>;
}

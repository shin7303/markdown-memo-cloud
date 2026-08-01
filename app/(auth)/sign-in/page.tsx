import { AuthForm } from "@/components/auth/auth-form";
export default function SignInPage() {
  return <AuthForm mode="sign-in" googleEnabled={googleEnabled()} />;
}

function googleEnabled() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

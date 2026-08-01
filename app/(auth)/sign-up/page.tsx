import { AuthForm } from "@/components/auth/auth-form";
export default function SignUpPage() {
  return (
    <AuthForm
      mode="sign-up"
      registrationEnabled={process.env.REGISTRATION_ENABLED !== "false"}
      googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)}
    />
  );
}

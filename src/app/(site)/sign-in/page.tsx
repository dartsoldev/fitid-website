import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { routes } from "@/constants/routes";
import { createMetadata } from "@/lib/seo";
import { safeNextPath } from "@/lib/users/google";
import { emailSignInConfigured } from "@/lib/users/email-code";
import { currentUser, googleSignInConfigured } from "@/lib/users/session";
import { EmailSignIn } from "@/components/auth/EmailSignIn";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { Container } from "@/components/ui/Container";
import { LogoMark } from "@/components/ui/Logo";

export const metadata: Metadata = createMetadata({
  title: "Sign in",
  description: "Sign in to Tryonclick with Google or with a code sent to your email. No password to remember.",
  path: routes.signIn,
  noIndex: true,
});

const ERRORS: Record<string, string> = {
  not_configured: "Sign-in is not switched on yet. Please check back soon.",
  cancelled: "Sign-in was cancelled. You can try again whenever you like.",
  expired: "That sign-in attempt timed out. Please try again.",
  too_many: "Too many attempts. Please wait a few minutes and try again.",
  blocked: "This account has been disabled. Contact support if you think that is a mistake.",
  failed: "We could not sign you in. Please try again.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  if (await currentUser()) redirect(next);

  const google = googleSignInConfigured();
  const email = emailSignInConfigured();
  const available = google || email;
  const error = params.error ? (ERRORS[params.error] ?? ERRORS.failed) : !available ? ERRORS.not_configured : "";

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
        <LogoMark className="size-11" />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink">Sign in to Tryonclick</h1>
        <p className="mt-2 text-muted">New here? This makes your free account too. No password to remember.</p>

        {error ? (
          <p role="alert" className="mt-5 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
            {error}
          </p>
        ) : null}

        {google ? <GoogleButton next={next} className="mt-6 h-12" /> : null}
        {google && email ? (
          <p className="my-4 flex items-center gap-3 text-xs uppercase tracking-wide text-muted">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </p>
        ) : null}
        {email ? <EmailSignIn next={next} from="sign_in_page" startOpen className={google ? "" : "mt-6"} /> : null}

        <p className="mt-6 flex items-start gap-2.5 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary-500" aria-hidden="true" />
          <span>
            With Google we only receive your name and email address. We never see your Google password and never post
            anything for you.
          </span>
        </p>
        <p className="mt-4 text-xs text-muted">
          By continuing you agree to our{" "}
          <Link href={routes.terms} className="underline underline-offset-2">
            Terms
          </Link>{" "}
          and{" "}
          <Link href={routes.privacy} className="underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </Container>
  );
}

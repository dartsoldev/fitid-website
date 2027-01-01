"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, X } from "lucide-react";
import { routes } from "@/constants/routes";
import { SIGNUP_BONUS_CREDITS } from "@/lib/credits/rules";
import { readConsent, track } from "@/lib/tracking/client";
import { fetchMe } from "@/lib/users/me-client";
import { closedRecently, listenForSignUp, rememberClosed, signUpPaused, type SignUpReason } from "@/lib/users/sign-up-popup";
import { cn } from "@/lib/utils";
import { EmailSignIn } from "./EmailSignIn";
import { GoogleButton } from "./GoogleButton";

/** Seconds on a page before the general invitation may appear. */
const INVITE_AFTER_S = 20;
/** Pages where an unasked popup would be in the way. Blog readers come from search, so they read in peace. */
const QUIET = [routes.signIn, routes.account, routes.dashboard, routes.credits, routes.developers, routes.install, routes.privacy, routes.terms, routes.security, routes.refundPolicy, routes.deleteAccount, routes.contact, routes.blog];

const TEXT: Record<SignUpReason, { title: string; body: string }> = {
  invite: { title: `Get ${SIGNUP_BONUS_CREDITS} free try-ons`, body: "Make a free account and see more clothes on yourself before you buy." },
  after_try: { title: `Like it? Get ${SIGNUP_BONUS_CREDITS} more, free`, body: "That was your last free try-on. Make a free account to keep going." },
  limit: { title: `Get ${SIGNUP_BONUS_CREDITS} more try-ons, free`, body: "You have used your 2 free try-ons. Make a free account to make this picture." },
};

/**
 * Invites visitors to make an account. It opens after their free try-on, when they want another
 * one, or once after a while on the site (then at most once a week). Never for signed-in people.
 *
 * The general invitation is a small card on phones, not a full cover: people can keep reading, and
 * Google ranks pages lower when a popup hides the page for visitors who come from search.
 */
export function SignUpPopup({ waitForConsent }: { waitForConsent: boolean }) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<SignUpReason>("invite");
  const [ways, setWays] = useState({ google: true, email: false });
  // A new form each time it opens, so a half-typed email from last time is gone.
  const [round, setRound] = useState(0);

  useEffect(() => {
    let stopped = false;
    async function open(why: SignUpReason) {
      const me = await fetchMe();
      const box = dialog.current;
      if (stopped || !box || box.open || !me || me.user || !me.signInAvailable) return;
      setReason(why);
      setWays({ google: me.google ?? true, email: me.email ?? false });
      setRound((n) => n + 1);
      if (why === "invite" && window.matchMedia("(max-width: 639px)").matches) box.show();
      else box.showModal();
      track("sign_up_popup_shown", { reason: why });
    }

    const stopListening = listenForSignUp((why) => void open(why));
    const quiet = QUIET.some((path) => pathname === path || pathname.startsWith(`${path}/`));
    let seconds = 0;
    const timer = setInterval(() => {
      if (document.hidden) return;
      seconds += 1;
      if (seconds < INVITE_AFTER_S) return;
      // One popup at a time: not while someone is trying clothes on, or before they answered the cookie question.
      if (signUpPaused() || document.querySelector("dialog[open]") || (waitForConsent && !readConsent())) return;
      clearInterval(timer);
      if (!closedRecently()) void open("invite");
    }, 1000);
    if (quiet) clearInterval(timer);
    return () => {
      stopped = true;
      stopListening();
      clearInterval(timer);
    };
  }, [pathname, waitForConsent]);

  const close = () => dialog.current?.close();
  const text = TEXT[reason];

  return (
    <dialog
      ref={dialog}
      aria-labelledby="sign-up-title"
      onClose={rememberClosed}
      onClick={(event) => {
        // A click on the dimmed area (the dialog element itself) closes it.
        if (event.target === event.currentTarget) close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
      className={cn(
        "fixed inset-x-3 bottom-3 top-auto z-50 m-0 max-h-[92vh] w-auto max-w-none overflow-y-auto rounded-2xl border border-line bg-white p-0 text-left shadow-float backdrop:bg-ink/50",
        "sm:inset-0 sm:m-auto sm:h-fit sm:w-full sm:max-w-md md:max-w-3xl",
      )}
    >
      <div className="md:grid md:grid-cols-[5fr_6fr]">
        {/* Left: what you get, shown with the same pictures as the home page. */}
        <div className="hidden flex-col justify-between gap-6 rounded-l-2xl bg-ink p-8 text-white md:flex">
          <div>
            <p className="text-3xl font-semibold leading-tight tracking-tight">See it on you before you buy.</p>
            <p className="mt-3 text-[15px] leading-relaxed text-white/75">Add one photo of yourself. Pick any clothes. See them on you in under a minute.</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { src: "/hero/shopper.webp", label: "Your photo", alt: "A shopper's own photo: a woman in a white top and trousers at home" },
              { src: "/hero/look-emerald.webp", label: "Try-on", alt: "The same woman shown in an emerald green dress" },
              { src: "/hero/look-floral.webp", label: "Try-on", alt: "The same woman shown in a floral dress" },
            ].map((picture) => (
              <figure key={picture.src} className="relative overflow-hidden rounded-xl bg-white/10">
                <Image src={picture.src} alt={picture.alt} width={192} height={281} sizes="96px" className="aspect-[2/3] w-full object-cover object-top" />
                <figcaption className="absolute inset-x-1 bottom-1 rounded-md bg-ink/70 px-1.5 py-0.5 text-center text-[11px] font-medium">{picture.label}</figcaption>
              </figure>
            ))}
          </div>
          <ul className="space-y-2 text-sm text-white/85">
            {["No card needed", "Your photo is removed within 7 days", "Credits do not run out while your account is open"].map((point) => (
              <li key={point} className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-primary-200" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: the sign-up itself. */}
        <div className="relative p-5 sm:p-8">
          <button type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full text-ink hover:bg-surface">
            <X className="size-5" aria-hidden="true" />
          </button>
          <h2 id="sign-up-title" className="pr-10 text-xl font-semibold tracking-tight text-ink sm:text-3xl">
            {text.title}
          </h2>
          <p className="mt-1.5 text-[15px] text-muted sm:mt-2 sm:text-base">{text.body}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm text-ink">
            <Check className="size-4 shrink-0 text-success" aria-hidden="true" />
            {reason === "invite" ? "Your first 2 try-ons are free. No card needed." : "Free to make. No card needed."}
          </p>
          <div className="mt-5 space-y-3">
            {ways.google ? (
              <div onClick={() => track("sign_in_clicked", { from: `popup_${reason}` })}>
                <GoogleButton next={pathname} className="h-12" />
              </div>
            ) : null}
            {ways.email ? <EmailSignIn key={round} next={pathname} from={`popup_${reason}`} startOpen={!ways.google} /> : null}
          </div>
          <p className="mt-4 text-center text-xs text-muted">
            By continuing you agree to our{" "}
            <Link href={routes.terms} onClick={close} className="underline underline-offset-2">
              Terms
            </Link>{" "}
            and{" "}
            <Link href={routes.privacy} onClick={close} className="underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </dialog>
  );
}

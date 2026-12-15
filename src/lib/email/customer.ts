import "server-only";
import type { ObjectId } from "mongodb";
import { after } from "next/server";
import { formatMoney } from "@/lib/billing/packs";
import { canSellCredits, readBillingConfig } from "@/lib/billing/rules";
import { collections, getDb } from "@/lib/db/mongo";
import { logger } from "@/lib/logger";
import type { StoreDoc } from "@/lib/stores";
import { storePlans } from "@/lib/stores";
import { TRYON_FREE_PER_DAY } from "@/lib/tryon/config";
import type { UserDoc } from "@/lib/users/session";
import { emailBrand, emailConfigured, sendEmail } from "./mailer";
import { accountDeletedEmail, outOfCreditsEmail, purchaseReceiptEmail, storePlanEmail, welcomeEmail, type StorePlanNews } from "./templates";

/**
 * Automatic emails to account holders. Each one is sent after the response, so a slow
 * mail server never delays a sign-in, a try-on or a Stripe webhook, and a failure is
 * only logged.
 */
function later(purpose: string, work: () => Promise<void>): void {
  after(async () => {
    try {
      await work();
    } catch (error) {
      logger.error("customer_email_failed", { purpose, error });
    }
  });
}

/** At most one "out of credits" email in this long, however often the balance hits zero. */
const OUT_OF_CREDITS_GAP_MS = 7 * 24 * 60 * 60 * 1000;

async function activeUser(userId: ObjectId): Promise<UserDoc | null> {
  return (await getDb()).collection<UserDoc>(collections.users).findOne({ _id: userId, status: "active" });
}

export function emailWelcome(user: Pick<UserDoc, "name" | "email">, bonus: number): void {
  later("welcome", async () => {
    await sendEmail({ to: user.email, purpose: "welcome", email: welcomeEmail(emailBrand(), { name: user.name, bonus, freePerDay: TRYON_FREE_PER_DAY }) });
  });
}

export function emailOutOfCredits(userId: ObjectId): void {
  later("out_of_credits", async () => {
    if (!emailConfigured()) return;
    const now = new Date();
    // One atomic step: still at zero, and not told recently. Two tabs cannot both send.
    const user = await (await getDb()).collection<UserDoc & { outOfCreditsEmailAt?: Date }>(collections.users).findOneAndUpdate(
      {
        _id: userId,
        status: "active",
        credits: { $lte: 0 },
        $or: [{ outOfCreditsEmailAt: { $exists: false } }, { outOfCreditsEmailAt: { $lt: new Date(now.getTime() - OUT_OF_CREDITS_GAP_MS) } }],
      },
      { $set: { outOfCreditsEmailAt: now } },
    );
    if (!user) return;
    await sendEmail({
      to: user.email,
      purpose: "out_of_credits",
      email: outOfCreditsEmail(emailBrand(), { name: user.name, freePerDay: TRYON_FREE_PER_DAY, canBuy: canSellCredits(readBillingConfig()) }),
    });
  });
}

export function emailReceipt(input: { userId: ObjectId; credits: number; amountCents: number; currency: string; sessionId: string }): void {
  later("receipt", async () => {
    const user = await activeUser(input.userId);
    if (!user) return;
    await sendEmail({
      to: user.email,
      purpose: "receipt",
      email: purchaseReceiptEmail(emailBrand(), {
        name: user.name,
        credits: input.credits,
        amount: formatMoney(input.amountCents, input.currency),
        balance: Math.max(0, user.credits ?? 0),
        date: new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(new Date()),
        reference: input.sessionId.slice(-10).toUpperCase(),
      }),
    });
  });
}

export function emailStorePlan(store: StoreDoc, plan: StoreDoc["plan"], news: StorePlanNews): void {
  later(`store_plan_${news}`, async () => {
    const owner = await activeUser(store.ownerId);
    if (!owner) return;
    const brand = emailBrand();
    await sendEmail({
      to: owner.email,
      purpose: `store_plan_${news}`,
      email: storePlanEmail(brand, {
        name: owner.name,
        storeName: store.name,
        planName: storePlans()[plan].name,
        storeUrl: `${brand.url}/dashboard/stores/${store._id.toHexString()}`,
        news,
      }),
    });
  });
}

export function emailAccountDeleted(user: Pick<UserDoc, "name" | "email">): void {
  later("account_deleted", async () => {
    await sendEmail({ to: user.email, purpose: "account_deleted", email: accountDeletedEmail(emailBrand(), { name: user.name }) });
  });
}

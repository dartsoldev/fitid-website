import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { changeMessageStatus, removeLead, replyToMessage } from "@/lib/actions/admin-leads";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { getLead, setLeadStatus } from "@/lib/admin/services/leads";
import { emailConfigured } from "@/lib/email/mailer";
import { Forbidden } from "@/components/admin/Forbidden";
import { Alert, Field, Input, Textarea } from "@/components/admin/form";
import { formatDateTime, PageHeader, Panel } from "@/components/admin/primitives";
import { LeadStatusPill } from "@/components/admin/LeadStatusPill";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Message" };

const NOTICES: Record<string, { tone: "success" | "error" | "info"; text: string }> = {
  sent: { tone: "success", text: "Your reply was sent to the customer." },
  failed: { tone: "error", text: "The reply could not be sent. It is saved below as not delivered. Check the email settings and try again." },
  empty: { tone: "error", text: "Write a reply before sending." },
  no_email: { tone: "info", text: "Email sending is not set up yet, so replies cannot be sent from here." },
};

export default async function MessagePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "inbox.view")) return <Forbidden permission="inbox.view" />;
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead || lead.kind !== "contact") notFound();

  // Opening a new message marks it as read.
  if (lead.status === "new" && (await setLeadStatus(lead.id, "read", "new"))) lead.status = "read";

  const canManage = hasPermission(admin, "inbox.manage");
  const canSend = canManage && emailConfigured();
  const notice = NOTICES[(await searchParams).notice ?? ""];

  return (
    <>
      <PageHeader title={lead.name ?? lead.email} description={`Received ${formatDateTime(lead.createdAt)}`} />
      <p className="-mt-2 mb-4 text-sm">
        <Link href="/admin/inbox" className="font-medium text-primary-500 hover:underline">
          ← Back to inbox
        </Link>
      </p>

      {notice ? (
        <Alert tone={notice.tone} className="mb-4">
          {notice.text}
        </Alert>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Panel title="Message">
            <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-ink">{lead.message}</p>
          </Panel>

          {lead.replies.length > 0 ? (
            <Panel title="Your replies">
              <ul className="space-y-4">
                {lead.replies.map((reply, index) => (
                  <li key={index} className="rounded-lg border border-line p-4">
                    <p className="text-xs text-muted">
                      {reply.adminEmail} · {formatDateTime(reply.sentAt)} ·{" "}
                      <span className={reply.delivered ? "text-success" : "text-error"}>{reply.delivered ? "Sent" : "Not delivered"}</span>
                    </p>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm text-ink">{reply.body}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          {canManage ? (
            <Panel title="Reply by email" description={`Goes to ${lead.email} in the Tryonclick email design, with their message quoted below yours.`}>
              <form action={replyToMessage} className="space-y-4">
                <input type="hidden" name="id" value={lead.id} />
                <Field label="Subject" htmlFor="reply-subject">
                  <Input id="reply-subject" name="subject" defaultValue="Re: your message to Tryonclick" maxLength={150} disabled={!canSend} />
                </Field>
                <Field label="Your reply" htmlFor="reply-body">
                  <Textarea id="reply-body" name="body" rows={8} maxLength={8000} required disabled={!canSend} placeholder="Write your answer here…" />
                </Field>
                <Button type="submit" disabled={!canSend}>
                  Send reply
                </Button>
                {!emailConfigured() ? <p className="text-sm text-muted">Add the SMTP settings to switch on sending.</p> : null}
              </form>
            </Panel>
          ) : null}
        </div>

        <div className="space-y-4">
          <Panel title="Details">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-muted">Email</dt>
                <dd>
                  <a href={`mailto:${lead.email}`} className="break-all text-primary-500 hover:underline">
                    {lead.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-muted">Topic</dt>
                <dd className="capitalize text-ink">{lead.topic ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">Status</dt>
                <dd className="mt-1">
                  <LeadStatusPill status={lead.status} />
                </dd>
              </div>
              <div>
                <dt className="text-muted">Automatic emails</dt>
                <dd className="text-ink">
                  Reply to customer: {lead.autoReplySent ? "sent" : "not sent"}
                  <br />
                  Alert to team: {lead.teamAlertSent ? "sent" : "not sent"}
                </dd>
              </div>
            </dl>
          </Panel>

          {canManage ? (
            <Panel title="Actions">
              <div className="flex flex-wrap gap-2">
                {lead.status === "archived" ? (
                  <form action={changeMessageStatus}>
                    <input type="hidden" name="id" value={lead.id} />
                    <input type="hidden" name="status" value="read" />
                    <Button type="submit" variant="secondary" size="sm">
                      Move back to inbox
                    </Button>
                  </form>
                ) : (
                  <form action={changeMessageStatus}>
                    <input type="hidden" name="id" value={lead.id} />
                    <input type="hidden" name="status" value="archived" />
                    <Button type="submit" variant="secondary" size="sm">
                      Archive
                    </Button>
                  </form>
                )}
                <details className="w-full">
                  <summary className="cursor-pointer text-sm font-medium text-error">Delete this message…</summary>
                  <form action={removeLead} className="mt-2">
                    <input type="hidden" name="id" value={lead.id} />
                    <p className="text-sm text-muted">This removes the message and your replies for good.</p>
                    <button type="submit" className="mt-2 inline-flex h-9 items-center rounded-lg bg-error px-3 text-sm font-medium text-white">
                      Yes, delete it
                    </button>
                  </form>
                </details>
              </div>
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  );
}

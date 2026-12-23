/**
 * Delivers one website enquiry to wherever MP-365 can see it: the
 * ContactSubmission table, the CONTACT_WEBHOOK_URL endpoint, or both.
 *
 * An enquiry counts as delivered when at least one of them accepted it, so the
 * site can take leads with a webhook alone. The visitor only sees an error when
 * nobody would have received the message.
 */

export type Lead = {
  name: string;
  email: string;
  company: string | null;
  message: string;
  /** Industry slug when submitted from an /industries/ page. */
  industry: string | null;
  topic: string | null;
  /** Canonical path of the page the form was submitted from. */
  sourcePath: string | null;
};

export type LeadStore = {
  /** Persists the lead and returns its id. */
  save: (lead: Lead) => Promise<string>;
  markForwarded: (id: string) => Promise<void>;
};

const WEBHOOK_TIMEOUT_MS = 8000;

/**
 * The JSON the receiver gets. A Power Automate flow maps these keys to table
 * columns, so renaming or removing one breaks that flow. `text` is a readable
 * summary for chat tools that only show a message.
 */
export function leadPayload(lead: Lead, submissionId: string, submittedAt: Date) {
  return {
    submissionId,
    submittedAt: submittedAt.toISOString(),
    ...lead,
    text: [
      `New MP-365 enquiry from ${lead.name}${lead.company ? ` (${lead.company})` : ""} <${lead.email}>`,
      ...(lead.industry ? [`Industry: ${lead.industry}`] : []),
      ...(lead.topic ? [`Topic: ${lead.topic}`] : []),
      ...(lead.sourcePath ? [`Page: ${lead.sourcePath}`] : []),
      "",
      lead.message,
    ].join("\n"),
  };
}

export async function deliverLead(
  lead: Lead,
  {
    store,
    webhookUrl,
    fetchFn = fetch,
  }: {
    /** Null when no database is configured. */
    store: LeadStore | null;
    webhookUrl: string | undefined;
    fetchFn?: typeof fetch;
  },
): Promise<boolean> {
  let savedId: string | null = null;
  if (store) {
    try {
      savedId = await store.save(lead);
    } catch (error) {
      console.error("[contact] failed to persist submission", error);
    }
  }

  const url = webhookUrl?.trim();
  if (!url) {
    if (!savedId) console.error("[contact] lead rejected: no database and no CONTACT_WEBHOOK_URL");
    return savedId !== null;
  }

  const submissionId = savedId ?? crypto.randomUUID();
  try {
    const res = await fetchFn(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leadPayload(lead, submissionId, new Date())),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[contact] webhook returned ${res.status} for ${submissionId}`);
      return savedId !== null;
    }
  } catch (error) {
    // The URL carries its own access key and fetch can quote it in the error
    // message, so only the error's name reaches the logs.
    console.error(
      `[contact] webhook failed for ${submissionId}: ${error instanceof Error ? error.name : "unknown error"}`,
    );
    return savedId !== null;
  }

  if (store && savedId) {
    try {
      await store.markForwarded(savedId);
    } catch (error) {
      console.error(`[contact] could not mark ${savedId} as forwarded`, error);
    }
  }
  return true;
}

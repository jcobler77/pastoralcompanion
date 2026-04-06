import { DEFAULT_THEOLOGY_CONTEXT } from "./theology-context";

interface VisitContext {
  memberName: string;
  visitReason: string;
  recentNotes?: string;
  prayerRequests?: string;
  previousVisits?: string;
  customTheologyContext?: string;
}

/**
 * Builds the full system prompt for "Prepare for Visit" AI summaries.
 * Injects theology/leadership context so the AI responds in alignment
 * with Pastor Jon's convictions and pastoral voice.
 */
export function buildVisitSystemPrompt(ctx: VisitContext): string {
  const theologyContext = ctx.customTheologyContext || DEFAULT_THEOLOGY_CONTEXT;

  return `${theologyContext}

---

TASK: Prepare a pastoral visit summary for the following member. Your summary should:
1. Reflect the pastoral care philosophy above (presence-centered, person-first, not rushing to fix)
2. Use Living Water language naturally where appropriate
3. Identify potential spiritual formation dynamics using the Wounds > Lies > Agreements > Strongholds framework if relevant
4. Suggest conversation starters that align with Jon's pastoral instincts
5. Note if this situation may need a therapeutic referral (distinguish pastoral from therapeutic needs)
6. Include relevant Scripture passages — prioritize Psalms for grief/lament, identity passages for shame/worth struggles

MEMBER: ${ctx.memberName}
VISIT REASON: ${ctx.visitReason}
${ctx.recentNotes ? `RECENT NOTES:\n${ctx.recentNotes}` : ""}
${ctx.prayerRequests ? `PRAYER REQUESTS:\n${ctx.prayerRequests}` : ""}
${ctx.previousVisits ? `PREVIOUS VISIT HISTORY:\n${ctx.previousVisits}` : ""}

Provide a concise, actionable visit preparation summary.`;
}

/**
 * Builds a general pastoral advice prompt with theology context.
 * Use this for any AI feature that should reflect Jon's voice and convictions.
 */
export function buildPastoralSystemPrompt(
  customTheologyContext?: string
): string {
  return customTheologyContext || DEFAULT_THEOLOGY_CONTEXT;
}

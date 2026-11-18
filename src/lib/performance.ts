/** Shared display scale for the interview UI and its server-side exports. */
export const overallLabels=['Insuffisant','À améliorer','Atteint','Dépasse les attentes','Exceptionnel'];
/** A review's completion deadline is its campaign end, distinct from the meeting date. */
export function reviewDeadline(review:{meeting_at?:string|null},campaign?:{ends_on?:string|null}){return campaign?.ends_on||String(review.meeting_at||'').slice(0,10)}

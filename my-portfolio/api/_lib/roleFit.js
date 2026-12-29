// Shared by the server (api/chat.js: fit-mode prompt, retrieval and the fit
// report) and the browser (src/lib/cannedAnswers.ts: such questions skip the
// canned widgets, which would otherwise answer a posting that says
// "experience" with the work history; ChatInterface: postings get a report).

const POSTING_WORDS = /\b(requirements?|responsibilit|qualifications?|about the (job|role)|we are looking|you will|your tasks|tasks|we offer|must have|nice to have|hiring|apply|candidate|anforderungen|aufgaben|wir bieten|dein profil|ihr profil|qualifikation|bewerb|stellenangebot)/g;

/** True for a pasted job posting: long, and written in recruiting words */
export function isJobPosting(question) {
    const q = question.toLowerCase();
    return q.length >= 300 && new Set(q.match(POSTING_WORDS) ?? []).size >= 2;
}

/**
 * True for a pasted job posting, or a question about fitting a role. Short
 * questions need "fit"-type wording plus a role word ("am I a good fit for an
 * ML intern role?").
 */
export function isRoleFit(question) {
    if (isJobPosting(question)) return true;
    const q = question.toLowerCase();
    return /\b(fit|suit(ed|able)?|match|qualified|right candidate|hire (you|mirang)|passt|passen|geeignet)\b/.test(q)
        && /\b(role|job|position|intern(ship)?|werkstudent|working student|team|opening|vacancy|stelle|rolle|praktikum)\b/.test(q);
}

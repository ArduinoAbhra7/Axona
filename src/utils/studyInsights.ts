export interface StudyLog {
    subject?: string;
    duration?: string | number;
    date?: string;
    timestamp?: number;
}

export interface StudyInsights {
    thisWeekMinutes: number;
    lastWeekMinutes: number;
    weekDiffMinutes: number;
    weekChangePct: number | null;
    streakDays: number;
    subjectTotals: { subject: string; minutes: number }[];
    leastStudiedSubject: string | null;
    recommendation: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function formatMinutes(mins: number): string {
    const total = Math.max(0, Math.round(mins));
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
}

function getLogTime(log: StudyLog): number | null {
    if (typeof log.timestamp === `number` &&
        !Number.isNaN(log.timestamp)) {
        return log.timestamp;
    }
    if (log.date) {
        const parsed = new Date(log.date).getTime();
        return Number.isNaN(parsed) ? null : parsed;
    }
    return null;
}

function toDayKey(ms: number): string {
    const d = new Date(ms);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, `0`);
    const day = String(d.getDate()).padStart(2, `0`);
    return `${year}-${month}-${day}`;
}

function dayKeyToMs(key: string): number {
    const [y, m, d] = key.split(`-`).map(Number);
    return new Date(y, m - 1, d).getTime();
}

function calculateStreak(logs: StudyLog[]): number {
    const uniqueDays = new Set<string>();
    for (const log of logs) {
        const t = getLogTime(log);
        if (t !== null) uniqueDays.add(toDayKey(t));
    }
    const sortedDays = Array.from(uniqueDays).sort((a, b) => (a < b ? 1 : -1));
    if (sortedDays.length === 0) return 0;

    const todayMs = dayKeyToMs(toDayKey(Date.now()));
    const newestMs = dayKeyToMs(sortedDays[0]);
    const gapFromToday = Math.round((todayMs - newestMs) / DAY_MS);
    if (gapFromToday !== 0 && gapFromToday !== 1) return 0;

    let streak = 1;
    for (let i = 1; i < sortedDays.length; i++) {
        const prevMs = dayKeyToMs(sortedDays[i - 1]);
        const currMs = dayKeyToMs(sortedDays[i]);
        if (Math.round((prevMs - currMs) / DAY_MS) === 1) {
            streak++;
        } else {
            break;
        }
    }
    return streak;
}
export function computeStudyInsights(
    logs: StudyLog[],
    userSubjects: string[] = []
): StudyInsights {
    const now = Date.now();
    const thisWeekStart = now - 7 * DAY_MS;
    const lastWeekStart = now - 14 * DAY_MS;

    let thisWeekMinutes = 0;
    let lastWeekMinutes = 0;

    const totalsBySubject = new Map<string, number>();

    for (const sub of userSubjects) {
        if (sub) totalsBySubject.set(sub, 0);
    }
    for (const log of logs) {
        const t = getLogTime(log);
        if (t === null) continue;
        const mins = Number(log.duration) || 0;

        if (t >= thisWeekStart && t <= now) {
            thisWeekMinutes += mins;
            const subject = log.subject || `General`;
            totalsBySubject.set(subject, (totalsBySubject.get(subject) || 0) + mins);
        } else if (t >= lastWeekStart && t < thisWeekStart) {
            lastWeekMinutes += mins;
        }
    }
    const subjectTotals = Array.from(totalsBySubject.entries())
        .map(([subject, minutes]) => ({ subject, minutes }))
        .sort((a, b) => b.minutes - a.minutes);

    const leastItem = subjectTotals.length > 0 ?
        subjectTotals[subjectTotals.length - 1] : null;
    const leastStudiedSubject = leastItem ? leastItem.subject : null;
    const weekDiffMinutes = thisWeekMinutes - lastWeekMinutes;

    const weekChangePct =
        lastWeekMinutes > 0
            ? Math.round((weekDiffMinutes / lastWeekMinutes) * 100) : null;


    const streakDays = calculateStreak(logs);

    let recommendation = 'Keep going — consistency beats cramming!';
    if (logs.length === 0) {
        recommendation = 'Log your first study session in NeuroLog to unlock personalised insights.';
    } else if (thisWeekMinutes === 0) {
        recommendation = 'No sessions logged this week yet — start with a 25-minute Pomodoro today.';
    } else if (leastItem && leastItem.minutes === 0) {
        recommendation = `You have not studied ${leastItem.subject} this week. Schedule a 30–45 minute block for it next.`;
    } else if (weekDiffMinutes < 0 && leastStudiedSubject) {
        recommendation = `You are ${formatMinutes(Math.abs(weekDiffMinutes))} behind last week. One focused ${leastStudiedSubject} session will close the gap.`;
    } else if (streakDays >= 3 && leastStudiedSubject) {
        recommendation = `Great ${streakDays}-day streak! Give ${leastStudiedSubject} a bit more time next to keep subjects balanced.`;
    } else if (leastStudiedSubject) {
        recommendation = `Solid week so far. Focus on ${leastStudiedSubject} next to balance your progress.`;
    }

    return {
        thisWeekMinutes,
        lastWeekMinutes,
        weekDiffMinutes,
        weekChangePct,
        streakDays,
        subjectTotals,
        leastStudiedSubject,
        recommendation
    };
}
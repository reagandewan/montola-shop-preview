import fs from "fs";
import path from "path";

/**
 * পাঠগুলো public/lessons/<slug>.html হিসেবে থাকে — একেকটি স্বয়ংসম্পূর্ণ HTML।
 * নতুন পাঠ যোগ করতে শুধু ফাইলটা ওই ফোল্ডারে রাখলেই হয়; কোনো কোড বদলাতে হয় না।
 *
 * প্রতিটি ফাইলের <head>-এ এই meta ট্যাগগুলো থাকলে তালিকায় সুন্দরভাবে সাজানো যায়:
 *   <meta name="lesson:class"   content="৮">
 *   <meta name="lesson:subject" content="বিজ্ঞান">
 *   <meta name="lesson:chapter" content="অধ্যায় ৬">
 *   <meta name="lesson:summary" content="এক লাইনের বর্ণনা">
 *   <meta name="lesson:order"   content="1">
 *
 * একটা পাঠ দুই রকমে থাকতে পারে — ভিডিও আর ইন্টারঅ্যাকটিভ। ইন্টারঅ্যাকটিভটা
 * এই HTML ফাইলটাই। ভিডিও যোগ করতে শুধু নিচের লাইনটা <head>-এ লিখুন —
 * YouTube লিঙ্কের শেষের আইডিটি (youtu.be/XXXX → XXXX):
 *   <meta name="lesson:video"   content="XXXXXXXXXXX">
 * লাইনটা না থাকলে ভিডিওর কার্ডটা “শীঘ্রই আসছে” লেখা অবস্থায় থাকবে।
 */
export interface Lesson {
    slug: string;
    title: string;
    className: string;
    subject: string;
    chapter: string;
    summary: string;
    order: number;
    /** YouTube আইডি — খালি হলে এই পাঠের ভিডিও সংস্করণ এখনো নেই */
    videoId: string;
}

const DIR = path.join(process.cwd(), "public", "lessons");

const meta = (html: string, name: string) => {
    const m = html.match(
        new RegExp(`<meta[^>]+name=["']${name}["'][^>]*content=["']([^"']*)["']`, "i")
    );
    return m ? m[1].trim() : "";
};

function parse(slug: string, html: string): Lesson {
    const t = html.match(/<title>([\s\S]*?)<\/title>/i);
    return {
        slug,
        title: (meta(html, "lesson:title") || (t ? t[1] : slug)).trim(),
        className: meta(html, "lesson:class"),
        subject: meta(html, "lesson:subject") || "অন্যান্য",
        chapter: meta(html, "lesson:chapter"),
        summary: meta(html, "lesson:summary"),
        order: parseInt(meta(html, "lesson:order") || "999", 10),
        videoId: meta(html, "lesson:video"),
    };
}

export function getLessons(): Lesson[] {
    if (!fs.existsSync(DIR)) return [];
    return fs
        .readdirSync(DIR)
        .filter((f) => f.endsWith(".html"))
        .map((f) => parse(f.replace(/\.html$/, ""), fs.readFileSync(path.join(DIR, f), "utf8")))
        .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "bn"));
}

export function getLesson(slug: string): Lesson | null {
    const file = path.join(DIR, `${slug}.html`);
    // slug দিয়ে ফোল্ডারের বাইরে যাওয়া আটকানো
    if (!file.startsWith(DIR + path.sep) || !fs.existsSync(file)) return null;
    return parse(slug, fs.readFileSync(file, "utf8"));
}

/** শ্রেণি → বিষয় অনুযায়ী সাজানো, তালিকার পাতার জন্য */
export function groupLessons(all: Lesson[]) {
    const byClass = new Map<string, Map<string, Lesson[]>>();
    for (const l of all) {
        const c = l.className || "অন্যান্য";
        if (!byClass.has(c)) byClass.set(c, new Map());
        const subs = byClass.get(c)!;
        if (!subs.has(l.subject)) subs.set(l.subject, []);
        subs.get(l.subject)!.push(l);
    }
    return [...byClass.entries()].map(([className, subs]) => ({
        className,
        subjects: [...subs.entries()].map(([subject, lessons]) => ({ subject, lessons })),
    }));
}

/* ────────────────────────────────────────────────────────────────────────────
 * শ্রেণি → বিষয় → অধ্যায় → পাঠ
 *
 * ঠিকানাগুলো পাঠের নিজের meta থেকেই তৈরি হয়, আলাদা কোনো তালিকা রাখতে হয় না।
 * নতুন পাঠের ফাইল রাখলেই শ্রেণি/বিষয়/অধ্যায়ের পাতাগুলো নিজে থেকে এসে যায়।
 * ──────────────────────────────────────────────────────────────────────────── */

/** ঠিকানায় বসানোর মতো অংশ — বাংলা অক্ষর থাকে, বিভাজকগুলো হাইফেন হয়ে যায়। */
export const partSlug = (s: string): string =>
    (s || "")
        .trim()
        .replace(/[·•—–]/g, " ")
        .replace(/[/\\?#&=+%:"'<>[\]{}|^~`]/g, " ")
        .replace(/[\s.,]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "onno";

/** "৮" → 8, যাতে শ্রেণিগুলো ৬, ৭, ৮ ক্রমে সাজে — অক্ষরের ক্রমে নয়। */
const numOf = (s: string): number => {
    const ascii = (s || "").replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
    const m = ascii.match(/\d+/);
    return m ? parseInt(m[0], 10) : 9999;
};

/** ঠিকানার অংশ মিলিয়ে দেখা — এনকোড হয়ে আসুক বা না আসুক, দুভাবেই মেলাই। */
const samePart = (slug: string, param: string): boolean => {
    if (slug === param) return true;
    try {
        if (slug === decodeURIComponent(param)) return true;
    } catch {
        /* ভাঙা এনকোডিং — তুলনা বাদ */
    }
    return false;
};

export interface ChapterNode {
    chapter: string;
    slug: string;
    lessons: Lesson[];
}
export interface SubjectNode {
    subject: string;
    slug: string;
    chapters: ChapterNode[];
    lessonCount: number;
}
export interface ClassNode {
    className: string;
    slug: string;
    subjects: SubjectNode[];
    lessonCount: number;
}

/** সব পাঠ থেকে পুরো গাছটা বানায়। getLessons() আগেই order অনুযায়ী সাজানো। */
export function getTree(): ClassNode[] {
    const tree = new Map<string, Map<string, Map<string, Lesson[]>>>();
    for (const l of getLessons()) {
        const c = l.className || "অন্যান্য";
        const s = l.subject || "অন্যান্য";
        const ch = l.chapter || "অন্যান্য";
        if (!tree.has(c)) tree.set(c, new Map());
        const subs = tree.get(c)!;
        if (!subs.has(s)) subs.set(s, new Map());
        const chs = subs.get(s)!;
        if (!chs.has(ch)) chs.set(ch, []);
        chs.get(ch)!.push(l);
    }

    return [...tree.entries()]
        .map(([className, subs]) => {
            const subjects = [...subs.entries()]
                .map(([subject, chs]) => {
                    const chapters = [...chs.entries()].map(([chapter, lessons]) => ({
                        chapter,
                        slug: partSlug(chapter),
                        lessons,
                    }));
                    return {
                        subject,
                        slug: partSlug(subject),
                        chapters,
                        lessonCount: chapters.reduce((n, c) => n + c.lessons.length, 0),
                    };
                })
                .sort((a, b) => a.subject.localeCompare(b.subject, "bn"));
            return {
                className,
                slug: partSlug(className),
                subjects,
                lessonCount: subjects.reduce((n, s) => n + s.lessonCount, 0),
            };
        })
        .sort((a, b) => numOf(a.className) - numOf(b.className));
}

export function findClass(className: string): ClassNode | null {
    return getTree().find((c) => samePart(c.slug, className)) ?? null;
}

export function findSubject(className: string, subject: string): { cls: ClassNode; sub: SubjectNode } | null {
    const cls = findClass(className);
    const sub = cls?.subjects.find((s) => samePart(s.slug, subject));
    return cls && sub ? { cls, sub } : null;
}

export function findChapter(
    className: string,
    subject: string,
    chapter: string
): { cls: ClassNode; sub: SubjectNode; chap: ChapterNode } | null {
    const found = findSubject(className, subject);
    const chap = found?.sub.chapters.find((c) => samePart(c.slug, chapter));
    return found && chap ? { ...found, chap } : null;
}

/** ঠিকানা বানানোর একটিমাত্র জায়গা, যাতে কোথাও আলাদা না হয়ে যায়। */
export const classHref = (c: { slug: string }) => `/lessons/c/${encodeURIComponent(c.slug)}`;
export const subjectHref = (c: { slug: string }, s: { slug: string }) =>
    `${classHref(c)}/${encodeURIComponent(s.slug)}`;
export const chapterHref = (c: { slug: string }, s: { slug: string }, ch: { slug: string }) =>
    `${subjectHref(c, s)}/${encodeURIComponent(ch.slug)}`;

export interface LessonNav {
    cls: ClassNode;
    sub: SubjectNode;
    chap: ChapterNode;
    /** অধ্যায়ের ভেতরে এই পাঠটি কত নম্বরে (১ থেকে) ও মোট কয়টি */
    index: number;
    total: number;
    prev: Lesson | null;
    next: Lesson | null;
}

/** একটি পাঠ গাছের কোথায় আছে, আর তার আগের-পরের পাঠ কোনটি। */
export function getLessonNav(slug: string): LessonNav | null {
    for (const cls of getTree())
        for (const sub of cls.subjects)
            for (const chap of sub.chapters) {
                const i = chap.lessons.findIndex((l) => l.slug === slug);
                if (i === -1) continue;
                return {
                    cls,
                    sub,
                    chap,
                    index: i + 1,
                    total: chap.lessons.length,
                    prev: i > 0 ? chap.lessons[i - 1] : null,
                    next: i < chap.lessons.length - 1 ? chap.lessons[i + 1] : null,
                };
            }
    return null;
}

/** ব্রেডক্রাম্বে যা যা বসে। ক্লায়েন্ট কম্পোনেন্টে যাবে বলে সবই সাধারণ মান। */
export interface LessonCrumb {
    label: string;
    prefixKey?: string;
    href?: string;
}

/**
 * শ্রেণি → বিষয় → অধ্যায় পর্যন্ত পথ। পাঠের পাতাগুলো এর পরে নিজেদের ধাপ যোগ করে,
 * তাই তিন জায়গায় একই তালিকা আলাদা করে লিখতে হয় না।
 */
export function trailTo(nav: LessonNav): LessonCrumb[] {
    return [
        { prefixKey: "lessons.classLabel", label: nav.cls.className, href: classHref(nav.cls) },
        { label: nav.sub.subject, href: subjectHref(nav.cls, nav.sub) },
        { label: nav.chap.chapter, href: chapterHref(nav.cls, nav.sub, nav.chap) },
    ];
}

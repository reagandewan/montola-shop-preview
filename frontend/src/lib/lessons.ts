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

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chapterHref, classHref, findSubject, getTree } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import BrowseGrid from "@/components/lessons/BrowseGrid";
import LessonCrumbs from "@/components/lessons/LessonCrumbs";

type Props = { params: Promise<{ className: string; subject: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return getTree().flatMap((c) =>
        c.subjects.map((s) => ({ className: c.slug, subject: s.slug }))
    );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { className, subject } = await params;
    const found = findSubject(className, subject);
    if (!found) return { title: "পাওয়া যায়নি · Montola School" };
    return { title: `${found.sub.subject} · শ্রেণি ${found.cls.className} · Montola School` };
}

/** তৃতীয় ধাপ: অধ্যায়। */
export default async function SubjectLessonsPage({ params }: Props) {
    const { className, subject } = await params;
    const found = findSubject(className, subject);
    if (!found) notFound();
    const { cls, sub } = found;

    const items = sub.chapters.map((ch) => ({
        href: chapterHref(cls, sub, ch),
        title: ch.chapter,
        count: ch.lessons.length,
        countKind: "lesson" as const,
    }));

    return (
        <main className="min-h-screen bg-gray-50 pt-24 pb-16">
            <RequireLogin>
                <div className="max-w-7xl mx-auto px-6">
                    <LessonCrumbs
                        items={[
                            { prefixKey: "lessons.classLabel", label: cls.className, href: classHref(cls) },
                            { label: sub.subject },
                        ]}
                    />
                    <BrowseGrid
                        items={items}
                        icon="chapter"
                        titleKey="lessons.pickChapterTitle"
                        subtitleKey="lessons.pickChapter"
                        columns={2}
                    />
                </div>
            </RequireLogin>
        </main>
    );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { classHref, findChapter, getTree, subjectHref } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import BrowseGrid from "@/components/lessons/BrowseGrid";
import LessonCrumbs from "@/components/lessons/LessonCrumbs";

type Props = { params: Promise<{ className: string; subject: string; chapter: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return getTree().flatMap((c) =>
        c.subjects.flatMap((s) =>
            s.chapters.map((ch) => ({ className: c.slug, subject: s.slug, chapter: ch.slug }))
        )
    );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { className, subject, chapter } = await params;
    const found = findChapter(className, subject, chapter);
    if (!found) return { title: "পাওয়া যায়নি · Montola School" };
    return { title: `${found.chap.chapter} · ${found.sub.subject} · Montola School` };
}

/** শেষ ধাপ: অধ্যায়ের পাঠগুলো, বইয়ের ক্রমেই। */
export default async function ChapterLessonsPage({ params }: Props) {
    const { className, subject, chapter } = await params;
    const found = findChapter(className, subject, chapter);
    if (!found) notFound();
    const { cls, sub, chap } = found;

    const items = chap.lessons.map((l) => ({
        href: `/lessons/${l.slug}`,
        title: l.title,
        body: l.summary,
    }));

    return (
        <main className="min-h-screen bg-gray-50 pt-24 pb-16">
            <RequireLogin>
                <div className="max-w-7xl mx-auto px-6">
                    <LessonCrumbs
                        items={[
                            { prefixKey: "lessons.classLabel", label: cls.className, href: classHref(cls) },
                            { label: sub.subject, href: subjectHref(cls, sub) },
                            { label: chap.chapter },
                        ]}
                    />
                    <BrowseGrid
                        items={items}
                        icon="lesson"
                        titleKey="lessons.pickLessonTitle"
                        subtitleKey="lessons.pickLesson"
                        columns={2}
                    />
                </div>
            </RequireLogin>
        </main>
    );
}

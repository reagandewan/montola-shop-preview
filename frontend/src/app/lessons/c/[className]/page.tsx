import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findClass, getTree, subjectHref } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import BrowseGrid from "@/components/lessons/BrowseGrid";
import LessonCrumbs from "@/components/lessons/LessonCrumbs";

type Props = { params: Promise<{ className: string }> };

/** পাঠগুলো ফাইল হিসেবে থাকে, তাই কোন শ্রেণিগুলো আছে তা বিল্ডেই জানা যায়। */
export const dynamicParams = false;

export function generateStaticParams() {
    return getTree().map((c) => ({ className: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { className } = await params;
    const cls = findClass(className);
    if (!cls) return { title: "পাওয়া যায়নি · Montola School" };
    return { title: `শ্রেণি ${cls.className} · পাঠসমূহ · Montola School` };
}

/** দ্বিতীয় ধাপ: বিষয়। */
export default async function ClassLessonsPage({ params }: Props) {
    const { className } = await params;
    const cls = findClass(className);
    if (!cls) notFound();

    const items = cls.subjects.map((s) => ({
        href: subjectHref(cls, s),
        title: s.subject,
        body: s.chapters.map((c) => c.chapter).join(" · "),
        count: s.lessonCount,
        countKind: "lesson" as const,
    }));

    return (
        <main className="min-h-screen bg-gray-50 pt-24 pb-16">
            <RequireLogin>
                <div className="max-w-7xl mx-auto px-6">
                    <LessonCrumbs items={[{ prefixKey: "lessons.classLabel", label: cls.className }]} />
                    <BrowseGrid
                        items={items}
                        icon="subject"
                        titleKey="lessons.pickSubjectTitle"
                        subtitleKey="lessons.pickSubject"
                        columns={3}
                    />
                </div>
            </RequireLogin>
        </main>
    );
}

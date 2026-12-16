import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLesson, getLessons } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import LessonBack from "@/components/lessons/LessonBack";
import LessonFrame from "@/components/lessons/LessonFrame";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
    return getLessons().map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const lesson = getLesson(slug);
    if (!lesson) return { title: "পাঠ পাওয়া যায়নি · Montola School" };
    return { title: `${lesson.title} · Montola School`, description: lesson.summary || undefined };
}

export default async function InteractiveLessonPage({ params }: Props) {
    const { slug } = await params;
    const lesson = getLesson(slug);
    if (!lesson) notFound();

    return (
        <main className="min-h-screen bg-gray-50 pt-20 pb-10">
            <RequireLogin>
                <div className="max-w-5xl mx-auto px-4">
                    <LessonBack href={`/lessons/${lesson.slug}`} labelKey="lessons.backToLesson" />
                    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                        <LessonFrame slug={lesson.slug} title={lesson.title} />
                    </div>
                </div>
            </RequireLogin>
        </main>
    );
}

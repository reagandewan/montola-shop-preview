import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import { getLesson, getLessons } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import LessonFrame from "@/components/lessons/LessonFrame";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
    return getLessons().map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const lesson = getLesson(slug);
    if (!lesson) return { title: "পাঠ পাওয়া যায়নি · Montola School" };
    return {
        title: `${lesson.title} · Montola School`,
        description: lesson.summary || undefined,
    };
}

export default async function LessonPage({ params }: Props) {
    const { slug } = await params;
    const lesson = getLesson(slug);
    if (!lesson) notFound();

    return (
        <main className="min-h-screen bg-gray-50 pt-20 pb-10">
            <RequireLogin>
                <div className="max-w-5xl mx-auto px-4">
                    <Link
                        href="/lessons"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:text-primary-800 transition py-3"
                    >
                        <LuArrowLeft size={16} /> সব পাঠ
                    </Link>
                    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                        <LessonFrame slug={lesson.slug} title={lesson.title} />
                    </div>
                </div>
            </RequireLogin>
        </main>
    );
}

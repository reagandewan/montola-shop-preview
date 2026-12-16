import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLesson, getLessons } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import LessonBack from "@/components/lessons/LessonBack";
import LessonHeading from "@/components/lessons/LessonHeading";

type Props = { params: Promise<{ slug: string }> };

/** যে পাঠে lesson:video মেটা ট্যাগ আছে, শুধু তারই ভিডিও পাতা তৈরি হয়। */
/**
 * পাঠগুলো public/lessons-এ ফাইল হিসেবে থাকে, তাই কোনগুলো আছে তা বিল্ডেই জানা।
 * এটা false না হলে অজানা ठিকানা পাওয়া-যায়নি পাতা দেখালেও HTTP 200 বলত —
 * সার্চ ইঞ্জিন তখন পাতাটাকে আসল বলে ধরত।
 */
export const dynamicParams = false;

export function generateStaticParams() {
    return getLessons()
        .filter((l) => l.videoId)
        .map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const lesson = getLesson(slug);
    if (!lesson) return { title: "পাঠ পাওয়া যায়নি · Montola School" };
    return { title: `${lesson.title} · Montola School`, description: lesson.summary || undefined };
}

export default async function VideoLessonPage({ params }: Props) {
    const { slug } = await params;
    const lesson = getLesson(slug);
    // ভিডিও না থাকলে এই পাতাটিরই অস্তিত্ব নেই — বেছে নেওয়ার পাতায় কার্ডটাও বন্ধ থাকে
    if (!lesson || !lesson.videoId) notFound();

    return (
        <main className="min-h-screen bg-gray-50 pt-20 pb-10">
            <RequireLogin>
                <div className="max-w-4xl mx-auto px-4">
                    <LessonBack href={`/lessons/${lesson.slug}`} labelKey="lessons.backToLesson" />
                    <LessonHeading lesson={lesson} />
                    <div className="aspect-video bg-black rounded-2xl overflow-hidden border border-gray-200">
                        <iframe
                            src={`https://www.youtube.com/embed/${lesson.videoId}?modestbranding=1&rel=0`}
                            title={lesson.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full border-0"
                        />
                    </div>
                </div>
            </RequireLogin>
        </main>
    );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chapterHref, getLesson, getLessonNav, getLessons, trailTo } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import LessonCrumbs from "@/components/lessons/LessonCrumbs";
import LessonPager from "@/components/lessons/LessonPager";
import LessonHeading from "@/components/lessons/LessonHeading";
import FormatChooser from "@/components/lessons/FormatChooser";

type Props = { params: Promise<{ slug: string }> };

/**
 * পাঠগুলো public/lessons-এ ফাইল হিসেবে থাকে, তাই কোনগুলো আছে তা বিল্ডেই জানা।
 * এটা false না হলে অজানা ठিকানা পাওয়া-যায়নি পাতা দেখালেও HTTP 200 বলত —
 * সার্চ ইঞ্জিন তখন পাতাটাকে আসল বলে ধরত।
 */
export const dynamicParams = false;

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

/** পাঠে ঢুকলে প্রথমে জিজ্ঞেস করা হয় — ভিডিওতে শিখবে, নাকি নিজে করে? */
export default async function LessonPage({ params }: Props) {
    const { slug } = await params;
    const lesson = getLesson(slug);
    if (!lesson) notFound();
    const nav = getLessonNav(slug);

    return (
        <main className="min-h-screen bg-gray-50 pt-20 pb-16">
            <RequireLogin>
                <div className="max-w-7xl mx-auto px-6">
                    {nav && <LessonCrumbs items={[...trailTo(nav), { label: lesson.title }]} />}
                    <LessonHeading lesson={lesson} />
                    {lesson.summary && (
                        <p className="text-gray-600 leading-relaxed -mt-4 mb-8">{lesson.summary}</p>
                    )}
                    <FormatChooser slug={lesson.slug} hasVideo={Boolean(lesson.videoId)} />
                    {nav && (
                        <LessonPager
                            prev={nav.prev}
                            next={nav.next}
                            chapterHref={chapterHref(nav.cls, nav.sub, nav.chap)}
                            index={nav.index}
                            total={nav.total}
                        />
                    )}
                </div>
            </RequireLogin>
        </main>
    );
}

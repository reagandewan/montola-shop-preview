import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chapterHref, getLesson, getLessonNav, getLessons, trailTo } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import LessonCrumbs from "@/components/lessons/LessonCrumbs";
import LessonPager from "@/components/lessons/LessonPager";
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
    const nav = getLessonNav(slug);

    return (
        <main className="min-h-screen bg-gray-50 pt-20 pb-10">
            <RequireLogin>
                <div className="max-w-7xl mx-auto px-6">
                    {nav && (
                        <LessonCrumbs
                            items={[
                                ...trailTo(nav),
                                { label: lesson.title, href: `/lessons/${lesson.slug}` },
                                { label: "", prefixKey: "lessons.videoTitle" },
                            ]}
                        />
                    )}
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

import type { Metadata } from "next";
import { classHref, getTree } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import BrowseGrid from "@/components/lessons/BrowseGrid";

export const metadata: Metadata = {
    title: "পাঠসমূহ · Montola School",
    description: "মোনতলা স্কুলের ইন্টারঅ্যাক্টিভ পাঠ — শ্রেণি ও বিষয় অনুযায়ী সাজানো।",
};

/** প্রথম ধাপ: শ্রেণি। যে শ্রেণিতে পাঠ আছে কেবল সেটিই দেখাই, যাতে ফাঁকা ক্লিক না হয়। */
export default function LessonsPage() {
    const items = getTree().map((c) => ({
        href: classHref(c),
        prefixKey: "lessons.classLabel",
        title: c.className,
        body: c.subjects.map((s) => s.subject).join(" · "),
        count: c.lessonCount,
        countKind: "lesson" as const,
    }));

    return (
        <main className="min-h-screen bg-gray-50 pt-24 pb-16">
            <RequireLogin>
                <div className="max-w-7xl mx-auto px-6">
                    <BrowseGrid
                        items={items}
                        icon="class"
                        titleKey="lessons.title"
                        subtitleKey="lessons.pickClass"
                        columns={3}
                    />
                </div>
            </RequireLogin>
        </main>
    );
}

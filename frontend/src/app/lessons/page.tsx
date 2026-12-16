import type { Metadata } from "next";
import { getLessons, groupLessons } from "@/lib/lessons";
import RequireLogin from "@/components/lessons/RequireLogin";
import LessonList from "@/components/lessons/LessonList";

export const metadata: Metadata = {
    title: "পাঠসমূহ · Montola School",
    description: "মোনতলা স্কুলের ইন্টারঅ্যাক্টিভ পাঠ — শ্রেণি ও বিষয় অনুযায়ী সাজানো।",
};

export default function LessonsPage() {
    const groups = groupLessons(getLessons());
    return (
        <main className="min-h-screen bg-gray-50 pt-24 pb-16 px-6">
            <RequireLogin>
                <LessonList groups={groups} />
            </RequireLogin>
        </main>
    );
}

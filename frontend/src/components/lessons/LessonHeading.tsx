"use client";

import { useI18n } from "@/contexts/I18nProvider";
import type { Lesson } from "@/lib/lessons";

/**
 * পাঠের উপরের পরিচয় অংশ — শ্রেণি · বিষয় · অধ্যায়, তারপর পাঠের নাম।
 * বেছে নেওয়ার পাতা আর ভিডিও পাতা — দুই জায়গাতেই একই চেহারা।
 */
export default function LessonHeading({ lesson }: { lesson: Lesson }) {
    const { t } = useI18n();

    // তালিকার পাতার মতো একই গড়ন: "শ্রেণি ৮" / "Class ৮"
    const crumb = [
        lesson.className && `${t("lessons.classLabel")} ${lesson.className}`,
        lesson.subject,
        lesson.chapter,
    ]
        .filter(Boolean)
        .join(" · ");

    return (
        <div className="mb-6">
            {crumb && <p className="text-sm font-semibold text-primary-700 mb-1">{crumb}</p>}
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-snug">
                {lesson.title}
            </h1>
        </div>
    );
}

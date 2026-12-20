"use client";

import type { Lesson } from "@/lib/lessons";

/**
 * পাঠের নাম। শ্রেণি · বিষয় · অধ্যায় আর এখানে লিখি না — ঠিক উপরেই ব্রেডক্রাম্ব
 * ওই পথটা দেখাচ্ছে, দুবার লিখলে একই কথা দুবার পড়তে হয়।
 */
export default function LessonHeading({ lesson }: { lesson: Lesson }) {
    return (
        <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-snug">
                {lesson.title}
            </h1>
        </div>
    );
}

"use client";

import Link from "next/link";
import { LuArrowLeft, LuArrowRight, LuLayoutList } from "react-icons/lu";
import { useI18n } from "@/contexts/I18nProvider";
import { localeNum } from "@/lib/classGroups";
import type { Lesson } from "@/lib/lessons";

/**
 * অধ্যায়ের ভেতরে এক পাঠ থেকে আরেক পাঠে — আগে ও পরে।
 * মাঝের বোতামটি অধ্যায়ের তালিকায় ফিরিয়ে নেয়, যাতে এক ধাপ উপরে ওঠা সহজ হয়।
 */
export default function LessonPager({
    prev,
    next,
    chapterHref,
    index,
    total,
    suffix = "",
}: {
    prev: Lesson | null;
    next: Lesson | null;
    chapterHref: string;
    index: number;
    total: number;
    /** একই ধরনে থেকে যেতে — ইন্টারঅ্যাকটিভ পাঠ থেকে পরেরটাও ইন্টারঅ্যাকটিভ */
    suffix?: string;
}) {
    const { t, lang } = useI18n();
    const n = (x: number) => localeNum(x, lang);

    const side =
        "group flex-1 min-w-0 bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-3 hover:border-primary-600 hover:shadow-lg hover:shadow-primary-100 transition-all duration-300";

    return (
        <div className="mt-8">
            <div className="flex flex-col sm:flex-row items-stretch gap-3">
                {prev ? (
                    <Link href={`/lessons/${prev.slug}${suffix}`} className={side}>
                        <LuArrowLeft
                            className="text-gray-300 group-hover:text-primary-600 group-hover:-translate-x-1 transition-all shrink-0"
                            size={20}
                            aria-hidden
                        />
                        <span className="min-w-0">
                            <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                {t("lessons.prev")}
                            </span>
                            <span className="block font-bold text-gray-900 leading-snug line-clamp-2">
                                {prev.title}
                            </span>
                        </span>
                    </Link>
                ) : (
                    <span className="flex-1 hidden sm:block" aria-hidden />
                )}

                {next ? (
                    <Link href={`/lessons/${next.slug}${suffix}`} className={`${side} sm:text-right`}>
                        <span className="min-w-0 sm:order-1 flex-1">
                            <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                {t("lessons.next")}
                            </span>
                            <span className="block font-bold text-gray-900 leading-snug line-clamp-2">
                                {next.title}
                            </span>
                        </span>
                        <LuArrowRight
                            className="text-gray-300 group-hover:text-primary-600 group-hover:translate-x-1 transition-all shrink-0 sm:order-2"
                            size={20}
                            aria-hidden
                        />
                    </Link>
                ) : (
                    <span className="flex-1 hidden sm:block" aria-hidden />
                )}
            </div>

            <div className="mt-4 text-center">
                <Link
                    href={chapterHref}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:text-primary-800 transition-colors"
                >
                    <LuLayoutList size={16} aria-hidden />
                    {t("lessons.lessonOf", { n: n(index), total: n(total) })}
                </Link>
            </div>
        </div>
    );
}

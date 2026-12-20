"use client";

import Link from "next/link";
import { LuChevronRight, LuHouse } from "react-icons/lu";
import { useI18n } from "@/contexts/I18nProvider";

export interface Crumb {
    /** দেখানোর লেখা */
    label: string;
    /** লেখার আগে বসবে এমন অনুবাদযোগ্য শব্দ, যেমন "শ্রেণি" */
    prefixKey?: string;
    /** লিঙ্ক — শেষ ধাপটির জন্য খালি, কারণ সেখানেই আছি */
    href?: string;
}

/**
 * শ্রেণি → বিষয় → অধ্যায় → পাঠ — উপরের দিকে ফিরে যাওয়ার পথ।
 * প্রতিটি ধাপ আলাদা লিঙ্ক, তাই এক ক্লিকেই যেকোনো উপরের ধাপে ফেরা যায়।
 */
export default function LessonCrumbs({ items }: { items: Crumb[] }) {
    const { t } = useI18n();

    return (
        <nav aria-label={t("lessons.breadcrumb")} className="mb-6">
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
                <li className="flex items-center">
                    <Link
                        href="/lessons"
                        className="inline-flex items-center gap-1.5 font-semibold text-gray-500 hover:text-primary-700 transition-colors"
                    >
                        <LuHouse size={14} />
                        {t("lessons.title")}
                    </Link>
                </li>
                {items.map((c, i) => {
                    const last = i === items.length - 1;
                    const text = c.prefixKey
                        ? [t(c.prefixKey), c.label].filter(Boolean).join(" ")
                        : c.label;
                    return (
                        <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
                            <LuChevronRight className="text-gray-300 shrink-0" size={14} aria-hidden />
                            {last || !c.href ? (
                                <span className="font-bold text-gray-900" aria-current="page">
                                    {text}
                                </span>
                            ) : (
                                <Link
                                    href={c.href}
                                    className="font-semibold text-gray-500 hover:text-primary-700 transition-colors"
                                >
                                    {text}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

"use client";

import Link from "next/link";
import { LuArrowRight, LuBookOpen, LuGraduationCap, LuLayers, LuLibrary } from "react-icons/lu";
import { useI18n } from "@/contexts/I18nProvider";
import { localeNum } from "@/lib/classGroups";

/** সার্ভার পাতা থেকে শুধু নামটা আসে — কম্পোনেন্ট পাঠানো যায় না। */
const ICONS = {
    class: LuGraduationCap,
    subject: LuLibrary,
    chapter: LuLayers,
    lesson: LuBookOpen,
} as const;

export type BrowseIcon = keyof typeof ICONS;
export type CountKind = "lesson" | "subject" | "chapter";

export interface BrowseItem {
    href: string;
    /** বড় করে দেখানো নাম — শ্রেণি ৮ / বিজ্ঞান / অধ্যায় ৬ */
    title: string;
    /** নামের আগে বসবে এমন অনুবাদযোগ্য শব্দ, যেমন "শ্রেণি" */
    prefixKey?: string;
    /** উপরের ছোট লেখা, থাকলে */
    eyebrow?: string;
    /** নিচের বর্ণনা, থাকলে */
    body?: string;
    /** "৬টি পাঠ" জাতীয় গোনা — অনুবাদ এখানেই হয় */
    count?: number;
    countKind?: CountKind;
}

/**
 * শ্রেণি, বিষয় ও অধ্যায়ের পাতাগুলো একই চেহারার কার্ডে দেখায়, তাই ধাপে ধাপে
 * নামার সময় শিক্ষার্থীর চোখে পাতাটা হঠাৎ বদলে যায় না।
 */
export default function BrowseGrid({
    items,
    icon,
    titleKey,
    subtitleKey,
    columns = 2,
}: {
    items: BrowseItem[];
    icon: BrowseIcon;
    titleKey: string;
    subtitleKey?: string;
    columns?: 2 | 3;
}) {
    const { t, lang } = useI18n();
    const Icon = ICONS[icon];

    /** ইংরেজিতে ১ আর অনেকের রূপ আলাদা; বাংলায় দুটো এক, তাই দুই কি-ই রাখা হয়েছে। */
    const countText = (n: number, kind: CountKind) =>
        t(`lessons.count.${kind}${n === 1 ? "One" : "Many"}`, { n: localeNum(n, lang) });

    return (
        <>
            <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
                    {t(titleKey)}
                </h1>
                {subtitleKey && <p className="text-gray-600 md:text-lg mt-2">{t(subtitleKey)}</p>}
            </header>

            {items.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">
                    <h2 className="text-xl font-bold text-gray-900 mb-1">{t("lessons.emptyTitle")}</h2>
                    <p className="text-gray-600">{t("lessons.emptyBody")}</p>
                </div>
            ) : (
                <div
                    className={`grid grid-cols-1 gap-4 ${
                        columns === 3 ? "md:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2"
                    }`}
                >
                    {items.map((it) => (
                        <Link
                            key={it.href}
                            href={it.href}
                            className="group bg-white rounded-2xl border border-gray-200 p-5 flex items-start gap-4 hover:border-primary-600 hover:shadow-lg hover:shadow-primary-100 transition-all duration-300"
                        >
                            <span className="w-11 h-11 rounded-xl bg-primary-600 text-white flex items-center justify-center shrink-0">
                                <Icon size={20} aria-hidden />
                            </span>
                            <span className="min-w-0 flex-1">
                                {it.eyebrow && (
                                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                        {it.eyebrow}
                                    </span>
                                )}
                                <span className="block font-bold text-gray-900 leading-snug">
                                    {it.prefixKey ? `${t(it.prefixKey)} ${it.title}` : it.title}
                                </span>
                                {it.body && (
                                    <span className="block text-sm text-gray-600 mt-1 leading-relaxed line-clamp-2">
                                        {it.body}
                                    </span>
                                )}
                                {typeof it.count === "number" && it.countKind && (
                                    <span className="block text-xs font-semibold text-primary-700 mt-2">
                                        {countText(it.count, it.countKind)}
                                    </span>
                                )}
                            </span>
                            <LuArrowRight
                                className="text-gray-300 group-hover:text-primary-600 group-hover:translate-x-1 transition-all shrink-0 mt-1"
                                size={20}
                                aria-hidden
                            />
                        </Link>
                    ))}
                </div>
            )}
        </>
    );
}

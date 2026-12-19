"use client";

import Link from "next/link";
import { LuArrowRight, LuClock, LuMousePointerClick, LuPlay } from "react-icons/lu";
import { useI18n } from "@/contexts/I18nProvider";

/**
 * একটি পাঠ দুই রকমে নেওয়া যায় — ভিডিও দেখে, অথবা নিজে করে।
 * যে রূপটা এখনো তৈরি হয়নি সেটা "শীঘ্রই আসছে" অবস্থায় দেখায়, ক্লিক করা যায় না।
 */
export default function FormatChooser({
    slug,
    hasVideo,
}: {
    slug: string;
    hasVideo: boolean;
}) {
    const { t } = useI18n();

    const cards = [
        {
            key: "video",
            href: `/lessons/${slug}/video`,
            ready: hasVideo,
            Icon: LuPlay,
            title: t("lessons.videoTitle"),
            body: t("lessons.videoBody"),
        },
        {
            key: "interactive",
            href: `/lessons/${slug}/interactive`,
            ready: true,
            Icon: LuMousePointerClick,
            title: t("lessons.interactiveTitle"),
            body: t("lessons.interactiveBody"),
        },
    ];

    return (
        <section>
            <h2 className="text-base font-bold text-gray-900 mb-4">
                {t("lessons.chooseFormat")}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl">
                {cards.map(({ key, href, ready, Icon, title, body }) => {
                    const inner = (
                        <>
                            <span
                                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                                    ready
                                        ? "bg-primary-600 text-white"
                                        : "bg-gray-100 text-gray-400"
                                }`}
                            >
                                <Icon size={22} />
                            </span>

                            <span className="block mt-4">
                                <span
                                    className={`block font-bold leading-snug ${
                                        ready ? "text-gray-900" : "text-gray-500"
                                    }`}
                                >
                                    {title}
                                </span>
                                <span
                                    className={`block text-sm mt-1 leading-relaxed ${
                                        ready ? "text-gray-600" : "text-gray-400"
                                    }`}
                                >
                                    {body}
                                </span>
                            </span>

                            <span
                                className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold ${
                                    ready ? "text-primary-700" : "text-gray-400"
                                }`}
                            >
                                {ready ? (
                                    <>
                                        {t("lessons.start")}
                                        <LuArrowRight
                                            size={16}
                                            className="group-hover:translate-x-1 transition-transform"
                                        />
                                    </>
                                ) : (
                                    <>
                                        <LuClock size={15} />
                                        {t("lessons.comingSoon")}
                                    </>
                                )}
                            </span>
                        </>
                    );

                    const base =
                        "rounded-2xl border p-5 flex flex-col items-start h-full transition-all duration-300";

                    return ready ? (
                        <Link
                            key={key}
                            href={href}
                            className={`group bg-white border-gray-200 hover:border-primary-600 hover:shadow-lg hover:shadow-primary-100 ${base}`}
                        >
                            {inner}
                        </Link>
                    ) : (
                        <div
                            key={key}
                            aria-disabled="true"
                            className={`bg-gray-50 border-gray-200 border-dashed cursor-not-allowed ${base}`}
                        >
                            {inner}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

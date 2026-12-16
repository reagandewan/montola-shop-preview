"use client";

import Link from "next/link";
import { LuArrowRight, LuBookOpen } from "react-icons/lu";
import { useI18n } from "@/contexts/I18nProvider";
import type { Lesson } from "@/lib/lessons";

interface Group {
    className: string;
    subjects: { subject: string; lessons: Lesson[] }[];
}

export default function LessonList({ groups }: { groups: Group[] }) {
    const { t, lang } = useI18n();
    const total = groups.reduce(
        (n, g) => n + g.subjects.reduce((m, s) => m + s.lessons.length, 0), 0
    );

    if (total === 0) {
        return (
            <div className="max-w-xl mx-auto text-center bg-white border border-gray-200 rounded-2xl p-10">
                <span className="w-14 h-14 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-4">
                    <LuBookOpen size={26} />
                </span>
                <h2 className="text-xl font-bold text-gray-900 mb-1">{t("lessons.emptyTitle")}</h2>
                <p className="text-gray-600">{t("lessons.emptyBody")}</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto">
            <header className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">
                    {t("lessons.title")}
                </h1>
                <p className="text-gray-600 md:text-lg max-w-2xl mx-auto">{t("lessons.subtitle")}</p>
            </header>

            <div className="space-y-10">
                {groups.map((g) => (
                    <section key={g.className}>
                        <div className="flex items-baseline gap-3 mb-4">
                            <h2
                                className={`text-sm font-bold text-gray-900 shrink-0 ${lang === "en" ? "uppercase tracking-widest" : ""}`}
                            >
                                {g.className ? `${t("lessons.classLabel")} ${g.className}` : t("lessons.other")}
                            </h2>
                            <div className="flex-1 h-px bg-gray-200" />
                        </div>

                        {g.subjects.map((s) => (
                            <div key={s.subject} className="mb-6 last:mb-0">
                                <p className="text-xs font-semibold uppercase tracking-wider text-primary-600 mb-3">
                                    {s.subject}
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {s.lessons.map((l) => (
                                        <Link
                                            key={l.slug}
                                            href={`/lessons/${l.slug}`}
                                            className="group bg-white rounded-2xl border border-gray-200 p-5 flex items-start gap-4 hover:border-primary-600 hover:shadow-lg hover:shadow-primary-100 transition-all duration-300"
                                        >
                                            <span className="w-11 h-11 rounded-xl bg-primary-600 text-white flex items-center justify-center shrink-0">
                                                <LuBookOpen size={20} />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                {l.chapter && (
                                                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                                        {l.chapter}
                                                    </span>
                                                )}
                                                <span className="block font-bold text-gray-900 leading-snug">{l.title}</span>
                                                {l.summary && (
                                                    <span className="block text-sm text-gray-600 mt-1 leading-relaxed line-clamp-2">
                                                        {l.summary}
                                                    </span>
                                                )}
                                            </span>
                                            <LuArrowRight
                                                className="text-gray-300 group-hover:text-primary-600 group-hover:translate-x-1 transition-all shrink-0 mt-1"
                                                size={20}
                                            />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </section>
                ))}
            </div>
        </div>
    );
}

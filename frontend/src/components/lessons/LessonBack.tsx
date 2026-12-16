"use client";

import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import { useI18n } from "@/contexts/I18nProvider";

/** পাঠের পাতাগুলোর উপরের "ফিরে যাও" লিঙ্ক। */
export default function LessonBack({ href, labelKey }: { href: string; labelKey: string }) {
    const { t } = useI18n();
    return (
        <Link
            href={href}
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:text-primary-800 transition py-3"
        >
            <LuArrowLeft size={16} /> {t(labelKey)}
        </Link>
    );
}

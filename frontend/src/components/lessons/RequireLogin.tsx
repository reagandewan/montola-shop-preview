"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/contexts/I18nProvider";
import LoadingSpinner from "@/components/LoadingSpinner";
import { LuLock } from "react-icons/lu";

/**
 * টেস্টিং পর্ব চলাকালীন পাঠগুলো সবার জন্য খোলা।
 *
 * নিচের সুইচটা `true` করলেই আগের নিয়ম ফিরে আসে — পাঠ দেখতে লগইন লাগবে
 * (শিক্ষক-অ্যাডমিনও দেখতে পারেন)। এর বাইরে আর কিছু বদলাতে হবে না;
 * `/lessons` ও `/lessons/<পাঠ>` দুটোই এই এক জায়গা থেকে নিয়ন্ত্রিত।
 */
const LOGIN_REQUIRED: boolean = false;

export default function RequireLogin({ children }: { children: React.ReactNode }) {
    const { user, isLoading } = useAuth();
    const { t } = useI18n();

    if (!LOGIN_REQUIRED) return <>{children}</>;

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <LoadingSpinner label={t("lessons.checking")} size="lg" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-6">
                <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl p-8 text-center">
                    <span className="w-14 h-14 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-4">
                        <LuLock size={26} />
                    </span>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">{t("lessons.loginTitle")}</h2>
                    <p className="text-gray-600 mb-6">{t("lessons.loginBody")}</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Link href="/auth/login" className="px-6 py-3 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 transition">
                            {t("auth.login")}
                        </Link>
                        <Link href="/auth/register" className="px-6 py-3 rounded-xl border-2 border-primary-600 text-primary-600 font-semibold hover:bg-primary-50 transition">
                            {t("auth.register")}
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}

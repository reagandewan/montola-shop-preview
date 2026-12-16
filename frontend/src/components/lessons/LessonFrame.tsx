"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * পাঠটি iframe-এ চলে, এতে তার নিজের CSS ও JavaScript সাইটের সাথে মেশে না।
 * ভেতরের পাঠ postMessage দিয়ে নিজের উচ্চতা জানায়, তাই আলাদা স্ক্রলবার আসে না।
 *
 * পাঠগুলো public/ থেকে সরাসরি আসে, তাই সেগুলো প্রায়ই React-এর শোনার ব্যবস্থা
 * চালু হওয়ার আগেই প্রথম উচ্চতাটা পাঠিয়ে দেয় — বার্তাটা তখন হারিয়ে যায় আর ফ্রেম
 * ৯০০px-এ আটকে থাকে। তাই লোড হওয়ার পর আমরা নিজেরাও একবার মেপে নিই; এরপরের
 * বদলগুলো (অংশ খুলতে থাকলে) ভেতরের ResizeObserver-এর বার্তা থেকেই আসে।
 */
export default function LessonFrame({ slug, title }: { slug: string; title: string }) {
    const ref = useRef<HTMLIFrameElement>(null);
    const [height, setHeight] = useState(900);

    const apply = useCallback((h: number) => {
        if (h > 200 && h < 60000) setHeight(Math.ceil(h));
    }, []);

    /** একই origin বলে ভেতরের পাঠকে সরাসরি মেপে নেওয়া যায়। */
    const measure = useCallback(() => {
        const doc = ref.current?.contentDocument;
        const win = ref.current?.contentWindow;
        if (!doc?.body || !win) return;
        const cs = win.getComputedStyle(doc.body);
        apply(
            doc.body.offsetHeight +
                parseFloat(cs.marginTop || "0") +
                parseFloat(cs.marginBottom || "0")
        );
    }, [apply]);

    useEffect(() => {
        const onMsg = (e: MessageEvent) => {
            // একই origin থেকে আসা উচ্চতার বার্তাই কেবল মানি
            if (e.origin !== window.location.origin) return;
            if (e.source !== ref.current?.contentWindow) return;
            const h = (e.data as { montolaLessonHeight?: number })?.montolaLessonHeight;
            if (typeof h === "number") apply(h);
        };
        window.addEventListener("message", onMsg);
        // ফ্রেমটা এই effect চালু হওয়ার আগেই লোড হয়ে গিয়ে থাকলে একবার মেপে নিই
        measure();
        return () => window.removeEventListener("message", onMsg);
    }, [apply, measure]);

    return (
        <iframe
            ref={ref}
            src={`/lessons/${slug}.html`}
            title={title}
            onLoad={measure}
            className="w-full border-0 block bg-white"
            style={{ height }}
        />
    );
}

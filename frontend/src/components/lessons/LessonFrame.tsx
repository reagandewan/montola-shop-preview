"use client";

import { useEffect, useRef, useState } from "react";

/**
 * পাঠটি iframe-এ চলে, এতে তার নিজের CSS ও JavaScript সাইটের সাথে মেশে না।
 * ভেতরের পাঠ postMessage দিয়ে নিজের উচ্চতা জানায়, তাই আলাদা স্ক্রলবার আসে না।
 * কোনো পাঠ উচ্চতা না জানালে একটা যুক্তিসঙ্গত উচ্চতায় থেমে থাকে।
 */
export default function LessonFrame({ slug, title }: { slug: string; title: string }) {
    const ref = useRef<HTMLIFrameElement>(null);
    const [height, setHeight] = useState(900);

    useEffect(() => {
        const onMsg = (e: MessageEvent) => {
            // একই origin থেকে আসা উচ্চতার বার্তাই কেবল মানি
            if (e.origin !== window.location.origin) return;
            if (e.source !== ref.current?.contentWindow) return;
            const h = (e.data as { montolaLessonHeight?: number })?.montolaLessonHeight;
            if (typeof h === "number" && h > 200 && h < 60000) setHeight(Math.ceil(h));
        };
        window.addEventListener("message", onMsg);
        return () => window.removeEventListener("message", onMsg);
    }, []);

    return (
        <iframe
            ref={ref}
            src={`/lessons/${slug}.html`}
            title={title}
            loading="lazy"
            className="w-full border-0 block bg-white"
            style={{ height }}
        />
    );
}

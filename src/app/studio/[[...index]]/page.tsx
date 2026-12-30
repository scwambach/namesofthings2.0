"use client";
import dynamic from "next/dynamic";

// Browser only. On the server, Sanity loads jsdom, which can't require the ES-module-only parse5 on Netlify.
const Studio = dynamic(() => import("./Studio"), { ssr: false });

export default function StudioPage() {
  return <Studio />;
}

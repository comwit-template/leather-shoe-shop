"use client";
import Link from "next/link";
import { storefrontText as text } from "@/lib/ui-text";
import { LastFinder, LastLink } from "@/services/app/_components/last-finder";

export function HomeFinder() {
  return (
    <LastFinder title={<h2>{text.fitLead}</h2>}>
      <LastLink />
      <Link href="/fit#measure" className="wh-link">
        {text.measure}
      </Link>
    </LastFinder>
  );
}

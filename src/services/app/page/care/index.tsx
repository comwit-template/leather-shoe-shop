"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { storefrontText as text } from "@/lib/ui-text";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";

/** 관리법. 사진과 글은 관리자에서 고친다. */
export default function Care() {
  return (
    <AppScreen>
      <main className="wh-page wh-wall">
        <h1 className="shop-page-title">{text.care}</h1>
        <Suspense fallback={<div className="wh-care" aria-busy="true" />}>
          <CareList />
        </Suspense>
        <ShopFooter />
      </main>
    </AppScreen>
  );
}

function CareList() {
  const care = useCatalog((s) => s.home.suspend()).data?.care ?? [];
  if (!care.length) return <EmptyState title="아직 올린 글이 없어요." />;
  return (
    <ol className="wh-care">
      {care.map(({ image, title, text }, index) => (
        <li key={image.url + index}>
          <img
            src={image.url}
            width={image.width}
            height={image.height}
            alt=""
            loading={index ? "lazy" : "eager"}
          />
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

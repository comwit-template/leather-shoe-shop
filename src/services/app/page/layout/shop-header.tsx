"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useMobile } from "@comwit/ui";
import { HandbagIcon, UserRoundIcon } from "lucide-react";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";
import { useHydrated } from "@/services/app/_components/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";

const MENU = [
  { href: "/products", label: text.products },
  { href: "/fit", label: text.fit },
  { href: "/care", label: text.care },
];

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <StoreNavigation showMenu /> : null;
}

export function ShopHeader() {
  const { isMobile } = useMobile();
  return <StoreNavigation showMenu={!isMobile} />;
}

function StoreNavigation({ showMenu }: { showMenu: boolean }) {
  // 홈에서는 머리글이 계단 사진 위에 얹히고, 큰 이름이 로고를 대신한다.
  const home = usePathname() === "/";
  return (
    <header className="shop-header wh-wall" data-home={home || undefined}>
      <Link href="/" className="shop-wordmark">
        {shopInfo.name}
      </Link>
      {showMenu && (
        <nav aria-label="쇼핑 메뉴">
          <Suspense fallback={<Menu path="" />}>
            <CurrentMenu />
          </Suspense>
        </nav>
      )}
      <div className="shop-header-tools">
        {showMenu && (
          <Link href="/account" aria-label={text.account}>
            <UserRoundIcon />
          </Link>
        )}
        <Link href="/cart" aria-label={text.cart}>
          <HandbagIcon />
          <CartCount />
        </Link>
      </div>
    </header>
  );
}

function CurrentMenu() {
  return <Menu path={usePathname() ?? ""} />;
}

function Menu({ path }: { path: string }) {
  return MENU.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={path === href ? "page" : undefined}
    >
      {label}
    </Link>
  ));
}

/** 담은 개수. 로그인하지 않았거나 비어 있으면 나오지 않는다. */
function CartCount() {
  const me = useUser((s) => s.me?.data);
  const cart = useCart((s) => (me ? s.cart.load(me.id).data : null));
  const hydrated = useHydrated();
  const count = cart?.items?.length ?? 0;
  return hydrated && count > 0 ? <i>{count}</i> : null;
}

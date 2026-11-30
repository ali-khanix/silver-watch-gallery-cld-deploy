"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  ExternalLink,
  FolderTree,
  GalleryHorizontal,
  Menu,
  Package,
  PanelTop,
  ShoppingBag,
  Users,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import AdminLogoutButton from "@/components/AdminLogoutButton";

const NAV_GROUPS = [
  {
    title: "فروشگاه",
    items: [
      { href: "/admin/products", label: "محصولات", icon: Package },
      { href: "/admin/categories", label: "دسته بندی ها", icon: FolderTree },
      { href: "/admin/brands", label: "برندها", icon: Award },
    ],
  },
  {
    title: "صفحه اصلی",
    items: [
      { href: "/admin/slides", label: "اسلایدها", icon: GalleryHorizontal },
      { href: "/admin/banners", label: "بنرها", icon: PanelTop },
    ],
  },
  {
    title: "فروش",
    items: [
      { href: "/admin/orders", label: "سفارش ها", icon: ShoppingBag },
      { href: "/admin/users", label: "کاربران", icon: Users },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const NavList = ({ onNavigate }: { onNavigate?: () => void }) => {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="flex flex-col gap-1">
      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="flex flex-col gap-1">
          <p className="px-3 pt-3 pb-1 text-xs text-zinc-400">{group.title}</p>
          {group.items.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-600 hover:bg-zinc-100"
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </div>
      ))}

      <div className="mt-3 flex flex-col gap-3 border-t pt-3 px-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-800"
        >
          <ExternalLink size={16} />
          مشاهده سایت
        </Link>
        <AdminLogoutButton />
      </div>
    </nav>
  );
};

const AdminSidebar = () => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const current = ALL_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  return (
    <>
      {/* Mobile and tablet: drawer */}
      <div className="lg:hidden mb-4">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="flex w-full items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm cursor-pointer">
            <Menu size={18} />
            <span className="font-medium">{current?.label ?? "پنل مدیریت"}</span>
          </SheetTrigger>
          <SheetContent className="bg-white px-4">
            <SheetHeader className="ps-10 pb-0">
              <SheetTitle>پنل مدیریت</SheetTitle>
            </SheetHeader>
            <NavList onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop: fixed sidebar */}
      <aside className="hidden lg:block w-52 shrink-0 self-start sticky top-28 rounded-xl border bg-white p-2">
        <p className="px-3 pt-2 text-sm font-bold">پنل مدیریت</p>
        <NavList />
      </aside>
    </>
  );
};

export default AdminSidebar;

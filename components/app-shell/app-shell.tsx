"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Archive, FileText, Plus, Settings, Trash2 } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";

const links = [
  { href: "/notes", label: "メモ", icon: FileText },
  { href: "/archive", label: "アーカイブ", icon: Archive },
  { href: "/trash", label: "ゴミ箱", icon: Trash2 },
  { href: "/settings/profile", label: "設定", icon: Settings },
];
export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  async function create() {
    const response = await fetch("/api/notes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    if (!response.ok) return;
    const { data } = await response.json();
    router.push(`/notes/${data.id}`);
    router.refresh();
  }
  async function signOut() {
    await authClient.signOut();
    router.replace("/");
    router.refresh();
  }
  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="hidden border-r border-[var(--border)] bg-[var(--surface)] p-3 md:flex md:flex-col">
        <Link href="/notes" className="mb-5 px-3 py-3 font-bold">
          Markdown Memo Cloud
        </Link>
        <button
          onClick={create}
          className="mb-3 flex min-h-11 items-center justify-center gap-2 rounded bg-indigo-600 px-3 text-white"
        >
          <Plus size={18} />
          新規メモ
        </button>
        <nav className="space-y-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex min-h-11 items-center gap-3 rounded px-3 ${pathname.startsWith(href) ? "bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-100" : ""}`}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <button
          onClick={signOut}
          className="mt-auto min-h-11 rounded border border-[var(--border)] px-3 text-left"
        >
          ログアウト
        </button>
      </aside>
      <main className="pb-20 md:pb-0">{children}</main>
      <nav
        aria-label="モバイルナビゲーション"
        className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-[var(--border)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {links
          .filter((link) => link.href !== "/trash")
          .map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-14 min-w-14 flex-col items-center justify-center gap-1 text-xs"
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
      </nav>
    </div>
  );
}

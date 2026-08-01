"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { authClient } from "@/lib/auth/auth-client";
import { safeNextUrl } from "@/lib/utils/next-url";

export function AuthForm({
  mode,
  registrationEnabled,
}: {
  mode: "sign-in" | "sign-up";
  registrationEnabled?: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const signUp = mode === "sign-up";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "")
      .trim()
      .toLowerCase();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();
    if (email.length > 254) {
      setError("入力内容を確認してください。");
      return;
    }
    if (signUp && password !== String(form.get("confirm") ?? "")) {
      setError("パスワード確認が一致しません。");
      return;
    }
    if (
      signUp &&
      (name.length < 1 || name.length > 50 || password.length < 12 || password.length > 128)
    ) {
      setError("入力内容を確認してください。");
      return;
    }
    setPending(true);
    try {
      const result = signUp
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password, rememberMe: true });
      if (result.error) {
        setError(
          signUp
            ? "登録を完了できませんでした。入力内容を確認してください。"
            : "メールアドレスまたはパスワードが正しくありません。",
        );
        return;
      }
      router.replace(safeNextUrl(params.get("next")));
      router.refresh();
    } catch {
      setError("通信に失敗しました。接続を確認して再試行してください。");
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-5">
      <section className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <h1 className="text-2xl font-bold">{signUp ? "アカウントを作成" : "ログイン"}</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Markdown Memo Cloud</p>
        {signUp && registrationEnabled === false ? (
          <p className="mt-6 rounded bg-amber-50 p-3 text-amber-900">
            現在、新規登録は停止しています。
          </p>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submit}>
            {signUp && (
              <label className="block">
                <span>表示名</span>
                <input
                  required
                  name="name"
                  maxLength={50}
                  className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
                />
              </label>
            )}
            <label className="block">
              <span>メールアドレス</span>
              <input
                required
                type="email"
                name="email"
                maxLength={254}
                autoComplete="email"
                className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
              />
            </label>
            <label className="block">
              <span>パスワード</span>
              <input
                required
                type="password"
                name="password"
                minLength={12}
                maxLength={128}
                autoComplete={signUp ? "new-password" : "current-password"}
                className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
              />
            </label>
            {signUp && (
              <label className="block">
                <span>パスワード確認</span>
                <input
                  required
                  type="password"
                  name="confirm"
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
                />
              </label>
            )}
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              disabled={pending}
              className="min-h-11 w-full rounded bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
            >
              {pending ? "処理中…" : signUp ? "登録する" : "ログイン"}
            </button>
          </form>
        )}
        <p className="mt-5 text-sm">
          {signUp ? (
            <>
              すでにアカウントがありますか？{" "}
              <Link className="text-indigo-600 underline" href="/sign-in">
                ログイン
              </Link>
            </>
          ) : (
            <>
              アカウントをお持ちでないですか？{" "}
              <Link className="text-indigo-600 underline" href="/sign-up">
                新規登録
              </Link>
            </>
          )}
        </p>
      </section>
    </main>
  );
}

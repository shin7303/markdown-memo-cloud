"use client";
import { useState } from "react";
import { useTheme } from "next-themes";
import { authClient } from "@/lib/auth/auth-client";

export function ProfilePanel({ name }: { name: string }) {
  const [value, setValue] = useState(name);
  const [message, setMessage] = useState("");
  const { theme, setTheme } = useTheme();
  async function save() {
    const result = await authClient.updateUser({ name: value.trim() });
    setMessage(result.error ? "変更できませんでした。" : "保存しました。");
  }
  return (
    <section>
      <h1 className="text-2xl font-bold">プロフィール</h1>
      <label className="mt-6 block max-w-md">
        表示名
        <input
          value={value}
          onChange={(event) => setValue(event.target.value.slice(0, 50))}
          className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
        />
      </label>
      <button
        onClick={() => void save()}
        className="mt-4 min-h-11 rounded bg-indigo-600 px-4 text-white"
      >
        保存
      </button>
      <label className="mt-8 block max-w-md">
        テーマ
        <select
          value={theme}
          onChange={(event) => setTheme(event.target.value)}
          className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
        >
          <option value="system">システム設定</option>
          <option value="light">ライト</option>
          <option value="dark">ダーク</option>
        </select>
      </label>
      <p role="status" className="mt-3">
        {message}
      </p>
    </section>
  );
}
export function SecurityPanel() {
  const [message, setMessage] = useState("");
  async function changePassword(form: FormData) {
    const result = await authClient.changePassword({
      currentPassword: String(form.get("current")),
      newPassword: String(form.get("next")),
      revokeOtherSessions: true,
    });
    setMessage(
      result.error
        ? "パスワードを変更できませんでした。"
        : "パスワードを変更し、他のセッションを失効しました。",
    );
  }
  async function revoke() {
    const result = await authClient.revokeOtherSessions();
    setMessage(
      result.error ? "セッションを失効できませんでした。" : "他のセッションを失効しました。",
    );
  }
  return (
    <section>
      <h1 className="text-2xl font-bold">セキュリティ</h1>
      <form action={(form) => void changePassword(form)} className="mt-6 max-w-md space-y-4">
        <label className="block">
          現在のパスワード
          <input
            required
            name="current"
            type="password"
            className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
          />
        </label>
        <label className="block">
          新しいパスワード
          <input
            required
            name="next"
            type="password"
            minLength={12}
            maxLength={128}
            className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
          />
        </label>
        <button className="min-h-11 rounded bg-indigo-600 px-4 text-white">パスワードを変更</button>
      </form>
      <button
        onClick={() => void revoke()}
        className="mt-8 min-h-11 rounded border border-[var(--border)] px-4"
      >
        他の端末をログアウト
      </button>
      <p role="status" className="mt-3">
        {message}
      </p>
    </section>
  );
}
export function DataPanel() {
  const [message, setMessage] = useState("");
  async function download() {
    const response = await fetch("/api/export");
    if (!response.ok) {
      setMessage("エクスポートに失敗しました。");
      return;
    }
    const url = URL.createObjectURL(await response.blob());
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "markdown-memo-cloud-export.zip";
    anchor.click();
    URL.revokeObjectURL(url);
  }
  async function remove(form: FormData) {
    if (String(form.get("confirmation")) !== "DELETE") {
      setMessage("確認文言が一致しません。");
      return;
    }
    const result = await authClient.deleteUser({ password: String(form.get("password")) });
    setMessage(result.error ? "アカウントを削除できませんでした。" : "アカウントを削除しました。");
    if (!result.error) location.assign("/");
  }
  return (
    <section>
      <h1 className="text-2xl font-bold">データ</h1>
      <button
        onClick={() => void download()}
        className="mt-6 min-h-11 rounded bg-indigo-600 px-4 text-white"
      >
        すべてのメモをZIPで出力
      </button>
      <section className="mt-10 rounded border border-red-300 p-5">
        <h2 className="font-bold text-red-800">アカウントを削除</h2>
        <p className="mt-2 text-sm">すべてのメモと設定が完全に削除され、元に戻せません。</p>
        <form action={(form) => void remove(form)} className="mt-4 max-w-md space-y-3">
          <label className="block">
            パスワード
            <input
              required
              name="password"
              type="password"
              className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
            />
          </label>
          <label className="block">
            確認文言（DELETE）
            <input
              required
              name="confirmation"
              className="mt-1 min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
            />
          </label>
          <button className="min-h-11 rounded bg-red-700 px-4 text-white">完全に削除する</button>
        </form>
      </section>
      <p role="status" className="mt-3">
        {message}
      </p>
    </section>
  );
}

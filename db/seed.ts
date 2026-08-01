import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/db/client";
import { notes, tags, users } from "@/db/schema";
import { normalizeTagName } from "@/lib/utils/tags";

async function seed() {
  if (process.env.APP_ENV === "production") throw new Error("本番環境でseedは実行できません。");
  const email = "demo@example.com";
  let user = (await db.select().from(users).where(eq(users.email, email)).limit(1))[0];
  if (!user) {
    await auth.api.signUpEmail({
      body: { name: "Demo User", email, password: "DemoPassword123!" },
    });
    user = (await db.select().from(users).where(eq(users.email, email)).limit(1))[0];
  }
  if (!user) throw new Error("デモユーザーを作成できませんでした。");
  const currentTags = await db.select().from(tags).where(eq(tags.userId, user.id));
  if (!currentTags.length)
    await db.insert(tags).values(
      ["仕事", "学習", "アイデア"].map((name) => ({
        userId: user!.id,
        name,
        normalizedName: normalizeTagName(name),
      })),
    );
  const currentNotes = await db.select().from(notes).where(eq(notes.userId, user.id));
  if (!currentNotes.length)
    await db.insert(notes).values([
      {
        userId: user.id,
        title: "Markdown Memo Cloudへようこそ",
        contentMd: "# ようこそ\n\nこれはローカル専用のサンプルメモです。",
      },
      {
        userId: user.id,
        title: "Markdownの例",
        contentMd: "## チェックリスト\n\n- [x] 書く\n- [ ] 整理する",
      },
      { userId: user.id, title: "アイデア", contentMd: "思いつきを自由に書き留めましょう。" },
    ]);
}
seed()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "seed failed");
    process.exit(1);
  });

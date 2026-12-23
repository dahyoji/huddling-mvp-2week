import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { CreateGroupForm } from "./create-group-form";

export default function GroupsPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-xl font-bold">내 정기 모임</h1>
      <Suspense fallback={<p>불러오는 중…</p>}>
        <SignedInBar />
        <CreateGroupForm />
        <GroupList />
      </Suspense>
    </main>
  );
}

async function SignedInBar() {
  // proxy.ts가 먼저 막지만, 화면에서도 한 번 더 확인한다.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <Card size="sm">
      <CardContent className="flex items-center justify-between">
      <p>
        로그인됨: <span className="font-medium">{user.email}</span>
      </p>
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="sm">
          로그아웃
        </Button>
      </form>
      </CardContent>
    </Card>
  );
}

// 내가 운영자인 정기 모임만 보인다. 걸러 내는 일은 DB 권한(RLS)이 한다.
async function GroupList() {
  const supabase = await createClient();
  const { data: groups, error } = await supabase
    .from("groups")
    .select("id, name")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p role="alert" className="text-destructive">
        모임 목록을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.
      </p>
    );
  }

  if (groups.length === 0) {
    return (
      <Card size="sm" className="border border-dashed border-border ring-0">
        <CardContent className="text-muted-foreground">첫 정기 모임을 만들어 보세요</CardContent>
      </Card>
    );
  }

  return (
    <Card size="sm" className="gap-0 py-0">
      <ul className="flex flex-col divide-y divide-border">
      {groups.map((group) => (
        <li key={group.id}>
          <Link
            href={`/groups/${group.id}`}
            className="block p-3 hover:bg-muted"
          >
            {group.name}
          </Link>
        </li>
      ))}
      </ul>
    </Card>
  );
}

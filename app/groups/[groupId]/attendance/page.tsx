import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { formatSeoulDateTime } from "@/lib/check-window";
import {
  summarizeAttendance,
  type AttendanceRecord,
} from "@/lib/attendance-summary";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 운영자 전용 출석 현황 (S8). 로그인 안 한 사람은 proxy.ts가 /login으로 보낸다.
// 모임에는 기수가 없다(D3). 표는 그 모임의 모든 회차, 멤버 옆에는 참가자의 기수(D12).
export default function AttendancePage({
  params,
}: PageProps<"/groups/[groupId]/attendance">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <Suspense fallback={<p>불러오는 중…</p>}>
        {params.then(({ groupId }) => (
          <AttendanceContent groupId={groupId} />
        ))}
      </Suspense>
    </main>
  );
}

async function AttendanceContent({ groupId }: { groupId: string }) {
  // proxy.ts가 먼저 막지만, 화면에서도 한 번 더 확인한다.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (!UUID_PATTERN.test(groupId)) return <NotAllowed />;

  // 아래 읽기는 모두 DB 권한(RLS)을 거친다. 그 모임의 운영자가 아니면 아무 줄도 오지 않는다.
  const supabase = await createClient();

  const { data: group } = await supabase
    .from("groups")
    .select("id, name, completion_min")
    .eq("id", groupId)
    .maybeSingle();
  if (!group) return <NotAllowed />;

  const completionMin: number | null = group.completion_min ?? null;

  const header = (
    <>
      <Link href={`/groups/${group.id}`} className="text-sm text-muted-foreground underline">
        ← {group.name}
      </Link>
      <h1 className="text-xl font-bold">{group.name} 출석 현황</h1>
      <p className="text-sm text-muted-foreground">
        {completionMin ? `${completionMin}회 이상 출석하면 완주` : "완주 기준 없음"}
      </p>
    </>
  );

  const { data: sessions, error: sessionsError } = await supabase
    .from("sessions")
    .select("id, number, starts_at")
    .eq("group_id", group.id)
    .order("number", { ascending: true });
  if (sessionsError) return <>{header}<LoadError /></>;

  if (sessions.length === 0) {
    return (
      <>
        {header}
        <p className="text-muted-foreground">아직 회차가 없어요. 모임 화면에서 회차를 먼저 만들어 주세요.</p>
      </>
    );
  }

  const numberBySession = new Map(sessions.map((s) => [s.id, s.number]));

  const { data: attendances, error: attendancesError } = await supabase
    .from("attendances")
    .select("session_id, member_id, members(name, cohort_number)")
    .in("session_id", sessions.map((s) => s.id));
  if (attendancesError) return <>{header}<LoadError /></>;

  const records: AttendanceRecord[] = attendances.map((a) => {
    // 출석 한 줄에 멤버는 한 명이다. 타입 정보가 없어 목록 모양으로도 올 수 있어 둘 다 받는다.
    const member = Array.isArray(a.members) ? a.members[0] : a.members;
    return {
      memberId: a.member_id,
      memberName: String(member?.name ?? "(이름 없음)"),
      memberCohort: member?.cohort_number ?? null,
      sessionNumber: numberBySession.get(a.session_id) ?? 0,
    };
  });

  const summary = summarizeAttendance(
    records,
    sessions.map((s) => s.number),
    completionMin,
  );

  if (summary.attendedMembers === 0) {
    return (
      <>
        {header}
        <Card size="sm" className="border border-dashed border-border ring-0">
        <CardContent className="text-muted-foreground">이 모임에는 아직 출석이 없어요</CardContent>
      </Card>
      </>
    );
  }

  return (
    <>
      {header}

      <div className="grid grid-cols-3 gap-4">
        {summary.completedMembers !== null && (
          <Stat label="완주" value={`${summary.completedMembers}명`} />
        )}
        <Stat label="출석한 멤버" value={`${summary.attendedMembers}명`} />
        {summary.completedMembers !== null && (
          <Stat label="완주율" value={`${summary.completionRate}%`} />
        )}
      </div>
      <p className="text-sm text-muted-foreground">열 때마다 지금 기록으로 다시 계산해요.</p>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>멤버</TableHead>
            <TableHead className="text-center">기수</TableHead>
            {sessions.map((s) => (
              <TableHead key={s.id} className="text-center">
                <div>{s.number}회차</div>
                <div className="text-xs font-normal text-muted-foreground">
                  {formatSeoulDateTime(new Date(s.starts_at))}
                </div>
              </TableHead>
            ))}
            <TableHead className="text-center">출석</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {summary.rows.map((row) => (
            <TableRow key={row.memberId}>
              <TableCell>{row.memberName}</TableCell>
              <TableCell className="text-center text-sm">
                {row.memberCohort ? `${row.memberCohort}기` : (
                  <span className="text-muted-foreground">기수 없음</span>
                )}
              </TableCell>
              {row.attended.map((came, i) => (
                <TableCell key={i} className="text-center" aria-label={came ? "출석" : "결석"}>
                  {came ? "○" : ""}
                </TableCell>
              ))}
              <TableCell className="text-center whitespace-nowrap">
                {row.count}회
                {row.completed && (
                  <Badge variant="done" className="ml-2">
                    완주
                  </Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}

function NotAllowed() {
  return (
    <Card size="sm">
        <CardContent role="alert" className="text-destructive">볼 수 없는 모임이에요</CardContent>
      </Card>
  );
}

function LoadError() {
  return (
    <p role="alert" className="text-destructive">
      출석 현황을 불러오지 못했어요. 잠시 뒤에 다시 시도해 주세요.
    </p>
  );
}

// 숫자 요약: 작은 이름이 위, 큰 숫자가 아래. 숫자에는 주색을 쓰지 않는다.
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card size="sm">
      <CardContent>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-3xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToastDemo } from "./toast-demo";

// 디자인 확인용 견본 페이지. 내 컴퓨터(npm run dev)에서만 열리고,
// 배포된 사이트에서는 "없는 페이지"가 나온다.
export default function LabPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-8 p-6">
      <h1 className="text-xl font-bold">디자인 견본</h1>

      <Section title="버튼">
        <div className="flex flex-wrap items-center gap-2">
          <Button>핵심 버튼</Button>
          <Button variant="ghost">보조 버튼</Button>
          <Button disabled>비활성</Button>
        </div>
      </Section>

      <Section title="입력칸">
        <Input placeholder="기본" />
        <Input placeholder="오류" aria-invalid />
        <p className="text-sm text-destructive">오류 안내 문구는 입력칸 아래에 적어요.</p>
        <Input placeholder="비활성" disabled />
        <NativeSelect className="w-full" defaultValue="">
          <option value="">기수를 골라 주세요</option>
          <option value="1">1기</option>
          <option value="2">2기</option>
        </NativeSelect>
      </Section>

      <Section title="카드와 숫자 요약">
        <Card size="sm">
          <CardContent>일반 카드예요. 바탕은 흰색, 선은 옅은 회색이에요.</CardContent>
        </Card>
        <div className="grid grid-cols-3 gap-4">
          <Stat label="완주" value="6명" />
          <Stat label="출석한 멤버" value="10명" />
          <Stat label="완주율" value="60%" />
        </div>
      </Section>

      <Section title="배지">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="done">완주</Badge>
          <Badge variant="secondary">기수 없음</Badge>
          <Badge variant="outline">보조</Badge>
        </div>
      </Section>

      <Section title="표 한 줄 (있음 ○, 없음 빈칸)">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>멤버</TableHead>
              <TableHead className="text-center">기수</TableHead>
              <TableHead className="text-center">1회차</TableHead>
              <TableHead className="text-center">2회차</TableHead>
              <TableHead className="text-center">3회차</TableHead>
              <TableHead className="text-center">출석</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>김민수</TableCell>
              <TableCell className="text-center text-sm">3기</TableCell>
              <TableCell className="text-center">○</TableCell>
              <TableCell className="text-center"></TableCell>
              <TableCell className="text-center">○</TableCell>
              <TableCell className="text-center whitespace-nowrap">
                2회
                <Badge variant="done" className="ml-2">
                  완주
                </Badge>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Section>

      <Section title="토스트">
        <ToastDemo />
      </Section>
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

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

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActionState } from "react";
import { createGroup, type CreateGroupState } from "./actions";

const initialState: CreateGroupState = { status: "idle" };

export function CreateGroupForm() {
  const [state, formAction, pending] = useActionState(
    createGroup,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <label htmlFor="name" className="font-medium">
        새 정기 모임 이름
      </label>
      <div className="flex gap-2">
        <Input
          // 만들고 나면 입력칸을 비운다
          key={state.status === "created" ? state.name : "form"}
          id="name"
          name="name"
          type="text"
          maxLength={50}
          defaultValue={state.status === "error" ? state.name : ""}
          placeholder="예: 화요일 저녁 독서 모임"
          aria-invalid={state.status === "error"}
          className="flex-1"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "만드는 중…" : "만들기"}
        </Button>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <span>완주 기준 (선택)</span>
        <Input
          key={state.status === "created" ? `${state.name}-min` : "form-min"}
          name="completionMin"
          type="number"
          min={1}
          max={100}
          inputMode="numeric"
          defaultValue={state.status === "error" ? state.completionMin : ""}
          placeholder="예: 3"
          className="w-20"
        />
        <span>회 이상 출석하면 완주</span>
      </label>
      <p className="text-xs text-muted-foreground">
        한 번만 하는 모임이거나 완주가 없는 모임이면 비워 두세요.
      </p>
      {state.status === "error" && (
        <p role="alert" className="text-destructive">
          {state.message}
        </p>
      )}
      {state.status === "created" && (
        <p className="text-foreground">“{state.name}” 모임을 만들었어요.</p>
      )}
    </form>
  );
}

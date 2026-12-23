"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActionState } from "react";
import { createSession, type CreateSessionState } from "./actions";

const initialState: CreateSessionState = { status: "idle" };

export function CreateSessionForm({ groupId }: { groupId: string }) {
  const [state, formAction, pending] = useActionState(
    createSession,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="groupId" value={groupId} />
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">날짜</span>
          <Input
            name="date"
            type="date"
            required
            defaultValue={state.status === "error" ? state.date : ""}
            aria-invalid={state.status === "error"}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">시작 시각 (한국 시간)</span>
          <Input
            name="time"
            type="time"
            required
            defaultValue={state.status === "error" ? state.time : ""}
            aria-invalid={state.status === "error"}
          />
        </label>
        <Button type="submit" disabled={pending}>
          {pending ? "만드는 중…" : "회차 만들기"}
        </Button>
      </div>
      {state.status === "error" && (
        <p role="alert" className="text-destructive">
          {state.message}
        </p>
      )}
      {state.status === "created" && (
        <p className="text-foreground">{state.at} 회차를 만들었어요.</p>
      )}
    </form>
  );
}

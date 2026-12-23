"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useActionState } from "react";
import { sendLoginLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle" };

export function LoginForm({ linkError }: { linkError: boolean }) {
  const [state, formAction, pending] = useActionState(
    sendLoginLink,
    initialState,
  );

  if (state.status === "sent") {
    return (
      <Card size="sm">
        <CardContent className="flex items-center gap-2">
          <Badge variant="done">완료</Badge>
          <span>{state.email}로 메일을 보냈어요. 메일함을 확인해 주세요.</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {linkError && state.status === "idle" && (
        <Card size="sm">
        <CardContent role="alert" className="text-destructive">링크가 만료됐어요. 이메일을 다시 넣어 주세요.</CardContent>
      </Card>
      )}
      <label htmlFor="email" className="font-medium">
        이메일
      </label>
      <Input
        id="email"
        name="email"
        type="text"
        inputMode="email"
        autoComplete="email"
        defaultValue={state.status === "error" ? state.email : ""}
        aria-invalid={state.status === "error"}
        placeholder="you@example.com"
      />
      {state.status === "error" && (
        <p role="alert" className="text-destructive">
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "보내는 중…" : "로그인 링크 받기"}
      </Button>
    </form>
  );
}

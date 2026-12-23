"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="ghost" onClick={() => toast.success("복사했어요")}>
        성공 토스트
      </Button>
      <Button
        variant="ghost"
        onClick={() => toast.error("복사하지 못했어요. 직접 선택해 복사해 주세요.")}
      >
        오류 토스트
      </Button>
    </div>
  );
}

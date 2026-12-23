"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyButton({ text }: { text: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("복사했어요");
    } catch {
      toast.error("복사하지 못했어요. 직접 선택해 복사해 주세요.");
    }
  }

  return (
    <Button type="button" size="sm" onClick={copy} className="self-start">
      복사
    </Button>
  );
}

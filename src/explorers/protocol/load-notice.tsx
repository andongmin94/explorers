// A lesson whose files did not arrive: say so, and offer to try again.
import { Button } from "@/components/ui/button.tsx";
import type { ProtocolController, Snapshot } from "./controller.ts";
import { protocolCatalog } from "./lessons/catalog.ts";

export function LoadNotice({
  controller,
  failed,
}: {
  controller: ProtocolController;
  failed: Snapshot["failed"];
}) {
  if (!failed) return null;
  const name = protocolCatalog.find(({ id }) => id === failed)?.name ?? failed;
  return (
    <div
      role="alert"
      data-notice="load-failed"
      className="fixed inset-x-3 bottom-4 z-[60] mx-auto flex max-w-[460px] flex-wrap items-center gap-2.5 rounded-group bg-window px-4 py-3 text-control text-label keep-all shadow-[0_8px_32px_rgb(0_0_0/24%)] ring-1 ring-separator-soft"
    >
      <span className="min-w-0 flex-[1_1_220px]">
        {name} 수업을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.
      </span>
      <Button variant="filled" data-action="retry-lesson" onClick={() => controller.retryLesson()}>
        다시 시도
      </Button>
      <Button variant="plain" onClick={() => controller.dismissFailure()}>
        닫기
      </Button>
    </div>
  );
}

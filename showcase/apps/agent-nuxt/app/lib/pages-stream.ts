import type { ChatStreamRequest } from '#shared/chat';
import { createMockPlan } from '../../server/utils/mock-llm';
import { formatSseEvent } from '../../server/utils/sse-frame';

function pause(delay: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('已停止生成', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop);
      resolve();
    }, delay);
    function stop() {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
      reject(new DOMException('已停止生成', 'AbortError'));
    }
    signal?.addEventListener('abort', stop, { once: true });
  });
}

/** Pages 不运行 Nitro，沿用原服务端的模拟计划和 SSE 编码供界面读取。 */
export async function pagesStream(_input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const payload = JSON.parse(String(init?.body ?? '{}')) as ChatStreamRequest;
  const plan = createMockPlan(payload);
  let index = 0;
  let cancelled = false;
  const encoder = new TextEncoder();
  return new Response(new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (cancelled || index >= plan.length) {
        controller.close();
        return;
      }
      const item = plan[index++];
      if (!item) { controller.close(); return; }
      await pause(Math.min(item.delayMs, 45), init?.signal);
      if (cancelled) return;
      controller.enqueue(encoder.encode(formatSseEvent(item.type, item.data)));
    },
    cancel() { cancelled = true; },
  }), { headers: { 'Content-Type': 'text/event-stream; charset=utf-8' } });
}

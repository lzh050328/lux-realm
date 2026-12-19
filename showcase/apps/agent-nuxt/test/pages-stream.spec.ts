import { describe, expect, it } from 'vitest';
import { pagesStream } from '~/lib/pages-stream';
import { createMockPlan } from '../server/utils/mock-llm';
import { formatSseEvent } from '../server/utils/sse-frame';

describe('Pages stream adapter', () => {
  it('preserves every frame from the original mock plan', async () => {
    const input = { messages: [{ role: 'user' as const, content: '你好' }], seed: 7 };
    const response = await pagesStream('/api/chat/stream', { body: JSON.stringify(input) });
    const expected = createMockPlan(input).map(item => formatSseEvent(item.type, item.data)).join('');
    expect(response.headers.get('Content-Type')).toContain('text/event-stream');
    expect(await response.text()).toBe(expected);
  });

  it('stops the stream when generation is cancelled', async () => {
    const abort = new AbortController();
    const response = await pagesStream('/api/chat/stream', {
      signal: abort.signal, body: JSON.stringify({ messages: [{ role: 'user', content: '工作流' }], seed: 1 }),
    });
    const reader = response.body!.getReader();
    const reading = reader.read();
    abort.abort();
    await expect(reading).rejects.toMatchObject({ name: 'AbortError' });
  });
});

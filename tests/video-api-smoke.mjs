// Run against local development only: node tests/video-api-smoke.mjs
import assert from 'node:assert/strict';
const base = process.env.SMOKE_BASE_URL ?? 'http://localhost:3000';
const target = new URL(base);
if (target.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(target.hostname)) {
  throw new Error('Run this persistence smoke check against a local development server only.');
}
const original = (await (await fetch(base + '/api/content')).json()).content;
const content = structuredClone(original);
const channel = 'UCabcdefghijklmnopqrstuv';
const video = { id: 'video-smoke-test', title: 'Published performance fixture', url: 'https://youtu.be/aB_cD-eF012', description: '', kind: 'performance', published: true };
content.videos = [video, { ...video, id: 'live-smoke-test', title: 'Published livestream fixture', kind: 'livestream', url: 'https://youtube.com/live/ZyXwVuT9876' }, { ...video, id: 'draft-smoke-test', title: 'Private video draft fixture', published: false }];
content.youtubeChannelId = `https://www.youtube.com/channel/${channel}`;
content.hiddenChannelVideos = ['https://youtu.be/Q9irBq5Ruic', 'jSfLCgxTmL8', 'not a video', 'jSfLCgxTmL8'];
const hidden = ['Q9irBq5Ruic', 'jSfLCgxTmL8'];
const put = (value, route = '/api/content') => fetch(base + route, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: value }) });
try {
  assert.equal((await put(content)).status, 200);
  const saved = (await (await fetch(base + '/api/content')).json()).content;
  assert.deepEqual(saved.videos, content.videos);
  assert.equal(saved.youtubeChannelId, channel);
  assert.deepEqual(saved.hiddenChannelVideos, hidden, 'hidden channel videos saved as IDs');
  const html = await (await fetch(base + '/gallery')).text();
  assert.ok(html.includes(video.title), 'published performance renders');
  assert.ok(html.includes('Published livestream fixture'), 'published livestream renders');
  assert.ok(!html.includes('Private video draft fixture'), 'draft excluded from public HTML and RSC payload');
  assert.ok(html.includes('All channel uploads') && html.includes('Academy livestream'), 'channel uploads and livestream render');
  assert.ok(html.includes(channel), 'connected channel passed to the player');
  assert.ok(html.includes('Q9irBq5Ruic'), 'hidden channel videos passed to the player');
  for (const route of ['/api/content', '/api/full-content']) {
    const bad = structuredClone(content); bad.videos[0].url = 'https://evil.example/embed/aB_cD-eF012';
    assert.equal((await put(bad, route)).status, 400);
    bad.videos = []; bad.youtubeChannelId = 'invalid-channel';
    assert.equal((await put(bad, route)).status, 400);
    const legacy = structuredClone(content); delete legacy.videos; delete legacy.youtubeChannelId; delete legacy.hiddenChannelVideos;
    assert.equal((await put(legacy, route)).status, 200);
    const persisted = (await (await fetch(base + '/api/content')).json()).content;
    assert.deepEqual(persisted.videos, content.videos);
    assert.equal(persisted.youtubeChannelId, channel);
    assert.deepEqual(persisted.hiddenChannelVideos, hidden);
  }
  const result = await (await fetch(`${base}/api/youtube-channel?url=${channel}`)).json();
  assert.equal(result.channelId, channel);
  assert.equal((await fetch(`${base}/api/youtube-channel?url=https://evil.example`)).status, 400);
  assert.equal((await fetch(base + '/api/content', { headers: { 'x-forwarded-host': 'academy.example' } })).status, 401);
  const deleted = structuredClone(content); deleted.videos = [];
  assert.equal((await put(deleted)).status, 200);
  assert.ok(!(await (await fetch(base + '/gallery')).text()).includes(video.title));
  console.log('PASS: video CRUD, live entries, draft privacy, automatic playlist, hidden channel videos, URL validation, legacy saves, lookup validation and authentication');
} finally {
  assert.equal((await put(original)).status, 200, 'restore original content');
  console.log('Original local content restored.');
}

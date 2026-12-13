import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateBridgeUrl,
  parseTelegramChatWhitelist,
  shizukuBridge,
  DEMO_PHONE_SCREEN_URL,
} from './shizukuBridge';

test('validateBridgeUrl permits localhost/127.0.0.1/LAN and rejects external or unsafe schemes', () => {
  assert.equal(validateBridgeUrl('http://127.0.0.1:8787/').valid, true);
  assert.equal(validateBridgeUrl('http://127.0.0.1:8787/').normalized, 'http://127.0.0.1:8787');
  assert.equal(validateBridgeUrl('http://192.168.1.42:8787').valid, true);
  assert.equal(validateBridgeUrl('https://evil.example.com').valid, false);
  assert.equal(validateBridgeUrl('javascript:alert(1)').valid, false);
});

test('parseTelegramChatWhitelist requires valid numeric Chat IDs', () => {
  assert.equal(parseTelegramChatWhitelist('').valid, false);
  assert.equal(parseTelegramChatWhitelist('abc123').valid, false);
  const ok = parseTelegramChatWhitelist('123456789, -1009876543210, 123456789');
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.ids, ['123456789', '-1009876543210']);
});

test('shizukuBridge falls back gracefully when local daemon is offline', async () => {
  const res = await shizukuBridge.executePhoneAction(
    { url: 'http://127.0.0.1:1', secretToken: '', autoApproveSafeActions: true },
    'launch_app',
    { appName: 'Maps' }
  );
  assert.equal(res.ok, true);
  assert.equal(res.simulated, true);
  assert.ok(res.summary.includes('Maps'));
});

test('DEMO_PHONE_SCREEN_URL is a self-contained inline SVG data URL for zero broken images', async () => {
  assert.ok(DEMO_PHONE_SCREEN_URL.startsWith('data:image/svg+xml;charset=utf-8,'));
  const decoded = decodeURIComponent(
    DEMO_PHONE_SCREEN_URL.replace('data:image/svg+xml;charset=utf-8,', '')
  );
  assert.ok(decoded.includes('<svg'));
  assert.ok(decoded.includes('Team Standup'));
  assert.ok(decoded.includes('#AX492'));

  const shot = await shizukuBridge.captureScreen({
    url: 'http://127.0.0.1:1',
    secretToken: '',
    autoApproveSafeActions: true,
  });
  assert.equal(shot.ok, true);
  assert.equal(shot.simulated, true);
  assert.equal(shot.screenshotUrl, DEMO_PHONE_SCREEN_URL);
});

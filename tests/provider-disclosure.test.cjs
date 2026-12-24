const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('both policy routes use the exact same disclosure', () => {
    assert.ok(read('index.html') === read('privacy.html'), 'policy routes differ');
});
test('both languages name the current service and clearly identify the not-yet-enabled alternate', () => {
    const html = read('privacy.html');
    const zh = html.split('<section id="zh-Hant">')[1].split('</section>')[0];
    const en = html.split('<section id="en" lang="en">')[1].split('</section>')[0];
    for (const [part, patterns] of [
        [zh, [/目前由 MiniMax/, /Meta 的 Muse/, /尚未對一般使用者啟用/, /仍可能由 MiniMax/, /夢境文字/]],
        [en, [/currently uses MiniMax/, /Meta’s Muse/, /not enabled for general users/, /MiniMax may still process/, /dream text/]],
    ]) {
        for (const pattern of patterns) assert.ok(pattern.test(part), 'missing provider statement: ' + pattern);
        assert.ok(/https:\/\/www\.minimax\.io\/privacy-policy-v2\.html/.test(part), 'MiniMax link missing');
        assert.ok(/https:\/\/www\.meta\.com\/help\/superintelligence\/4532990443643263\//.test(part), 'Meta link missing');
    }
    assert.ok(/最後更新：2026 年 12 月 24 日/.test(zh), 'Chinese date missing');
    assert.ok(/Last updated: December 24, 2026/.test(en), 'English date missing');
});

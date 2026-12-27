const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'terms.html'), 'utf8').replace(/<(style|script)>[\s\S]*?<\/\1>/g, '');
// The languages of the app's consent window: it opens terms.html#<language>.
const LANGUAGES = ['zh-TW', 'zh-CN', 'en', 'ja', 'ko', 'de', 'es', 'fr', 'id', 'it', 'pt', 'th', 'vi'];
const part = language => html.split(`<section id="${language}"`)[1].split('</section>')[0];

test('every language of the app has the whole terms and a link to them', () => {
    assert.deepEqual([...html.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]), LANGUAGES);
    for (const language of LANGUAGES) {
        assert.ok(html.includes(`<a href="#${language}"`), language);
        assert.equal(part(language).match(/<h2>/g).length, 10, language);
        assert.equal(part(language).match(/<li>/g).length, 15, language);
    }
});
test('every language says the same numbers, services and contact', () => {
    for (const language of LANGUAGES) {
        const text = part(language).replace(/<[^>]+>/g, ' ');
        for (const word of ['1.3.0', '2026', '27', 'UTC', 'EClaw', 'Muse', 'MiniMax', 'Hank Huang', 'support@eclawbot.com']) {
            assert.ok(text.includes(word), `${language}: ${word}`);
        }
        assert.ok(/2[.,\s\u00a0]?000/.test(text), language + ': 2000');
        for (const number of [8, 6, 13]) assert.ok(new RegExp(`(^|[^\\d.])${number}([^\\d.]|$)`).test(text), `${language}: ${number}`);
    }
});
test('nothing is left open and no law, refund or suspension is promised', () => {
    assert.ok(!/【|】|待定|TBD|TODO|\{[mp]/.test(html));
    assert.ok(!/適用法律|準據法|中華民國|governing law|jurisdiction|退費|refund|停權|suspend/i.test(html));
    assert.ok(!/@gmail\.com/.test(html));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { buildQuoteLink, quoteCopy } from '../src/lib/quote-link.ts';
const cases = [
 ['product','urun','tr','Ürün','Ölçü / alan'],
 ['project','proje','en','Reference project','Dimensions'],
 ['service','hizmet','ar','الخدمة','المقاسات']
];
for (const [kind, route, lang, label, field] of cases) {
 test(kind + ' quote link', () => {
   const url = new URL(buildQuoteLink({kind, name: 'Özel & tasarım', slug: 'örnek-ürün', lang}));
   assert.equal(url.origin, 'https://wa.me');
   assert.equal(url.pathname, '/905325674537');
   const msg = url.searchParams.get('text');
   assert.ok(msg.includes(label + ': Özel & tasarım'));
   assert.ok(msg.includes('https://bybossmimarlik.com/' + lang + '/' + route + '/' + encodeURIComponent('örnek-ürün')));
   assert.ok(msg.includes(field));
   assert.ok(quoteCopy(lang).button.length > 0);
 });
}
test('clip quote and fallback locale', () => {
 const msg = new URL(buildQuoteLink({kind:'product', name:'Klips', lang:'unknown', isClip:true})).searchParams.get('text');
 assert.ok(msg.includes('klips adedi'));
 assert.ok(msg.includes('Adet:'));
 assert.ok(!msg.includes('/undefined'));
});
test('no link for missing or dot slug', () => {
 for (const slug of [undefined,'','.','..']) {
   const msg = new URL(buildQuoteLink({kind:'service',name:'Test',slug})).searchParams.get('text');
   assert.ok(!msg.includes('https://bybossmimarlik.com/'));
 }
});

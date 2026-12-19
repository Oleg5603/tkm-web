const fs=require('node:fs'),a=require('node:assert/strict');
for(const f of ['index.html','topics.html','biological-age.html']){
 const s=fs.readFileSync(f,'utf8');a.match(s,/name="robots" content="index,follow"/);a.match(s,/rel="canonical"/);
}
for(const f of ['validation.html','reviews.html','privacy.html','terms.html'])a.match(fs.readFileSync(f,'utf8'),/noindex,nofollow/);
const robots=fs.readFileSync('robots.txt','utf8');a.match(robots,/Allow: \//);a.doesNotMatch(robots,/Disallow: \/\s*$/m);
for(const f of ['tkm-web-demo.mp4','tkm-web-demo.jpg','tkm-web-demo.vtt'])a.ok(fs.statSync('assets/media/'+f).size>0);
a.match(fs.readFileSync('index.html','utf8'),/assets\/media\/tkm-web-demo\.mp4/);

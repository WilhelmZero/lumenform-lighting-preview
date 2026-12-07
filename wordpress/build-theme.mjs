import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'interactive');
const out = path.join(import.meta.dirname, 'lumenform');
fs.mkdirSync(path.join(out, 'assets'), {recursive:true});
fs.mkdirSync(path.join(out, 'content'), {recursive:true});
for (const file of fs.readdirSync(src)) {
  if (/\.(png|webp|css)$/.test(file) || file === 'assets') {
    fs.cpSync(path.join(src,file), path.join(out,'assets',file), {recursive:true});
  }
}
const script = fs.readFileSync(path.join(src,'app.js'),'utf8');
const prefix = script.split('app.innerHTML = pages[theme];')[0];
const context = {
  URLSearchParams, location:{search:''},
  document:{querySelector:()=>({}),querySelectorAll:()=>[],body:{classList:{add(){}}}}
};
let home = vm.runInNewContext(prefix + '\npages.d;', context);
home = home.replace(/<header[\s\S]*?<\/header>/,'').replace(/<footer[\s\S]*?<\/footer>/,'');
const rewrite = html => html
  .replace(/(?:\.\/)?\?theme=d(?:&amp;|&)product=([^"\s]+)/g,'{{LF_HOME}}?product=$1')
  .replace(/(?:\.\/)?\?theme=d/g,'{{LF_HOME}}')
  .replace(/(src=")(?!(?:https?:|data:))([^"#]+)"/g,'$1{{LF_ASSET}}$2"')
  .replace(/url\('([^']+)'\)/g,"url('{{LF_ASSET}}$1')");
fs.writeFileSync(path.join(out,'content','home.html'),rewrite(home).trim()+'\n');
const enhancements = ['lw-light-lab','lw-finder','lw-planning'].map(className => {
  const section = home.match(new RegExp(`<section class="section ${className}"[\\s\\S]*?<\\/section>`));
  if (!section) throw new Error(`Missing homepage section: ${className}`);
  return rewrite(section[0]);
}).join('\n');
const child = path.join(import.meta.dirname,'lumewoven');
fs.mkdirSync(path.join(child,'assets'),{recursive:true});
fs.writeFileSync(path.join(child,'home-enhancements.html'),enhancements+'\n');
for (const file of ['ui.js','ui.css','enhancements.css']) {
  fs.copyFileSync(path.join(src,file),path.join(child,'assets',file));
}
for (const file of ['light-lab-ambient.webp','light-lab-illuminated.webp']) {
  fs.copyFileSync(path.join(src,'assets',file),path.join(child,'assets',file));
}
for (const slug of ['led-strip','cob-led-strip','led-neon-flex','led-sheet']) {
  const html = fs.readFileSync(path.join(src,slug+'.html'),'utf8');
  fs.writeFileSync(path.join(out,'content',slug+'.html'),rewrite(html.match(/<main>([\s\S]*?)<\/main>/)[1]).trim()+'\n');
}
let interactions = 'const params = new URLSearchParams(location.search);\nconst theme = "d";\n' + script.split('app.innerHTML = pages[theme];')[1];
interactions = interactions.replace(/const productPages = \{[^;]+;/,'const productPages = window.Lumewoven.pages;').replace("params.get('product')","params.get('lf_product')");
fs.writeFileSync(path.join(out,'assets','interactions.js'),interactions);
console.log('Built LumeWoven WordPress theme assets and editable page content.');

// One-off copy-pipeline baseline for Batch 1 (two-team review fixes).
// Loads the repo's CURRENT index.html in headless Chromium, sets the editor
// to 3 fixed docs, captures window.getWechatHTML().html for each, and writes
// { doc, sha256, length, html } to the JSON file given as argv[2].
// Run the same script before and after the Batch 1 changes; the outputs
// must be byte-identical.
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.argv[2] || path.join(REPO, 'tests', 'baseline-batch1.json');
const INDEX_URL = 'file://' + path.join(REPO, 'index.html');

function findChromiumExe() {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXE) return process.env.PLAYWRIGHT_CHROMIUM_EXE;
  const base = path.join(process.env.HOME || '/home/hatch', '.cache', 'ms-playwright');
  if (!existsSync(base)) return null;
  for (const dir of readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-'))) {
    const exe = path.join(base, dir, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
    if (existsSync(exe)) return exe;
  }
  return null;
}

const DOC_A = `# 基线测试文档

这是一段正文，包含**加粗**和 \`行内代码\`。

## 表格

| 名称 | 数值 |
| ---- | ---- |
| 苹果 | 10 |
| 香蕉 | 20 |

## 代码块

\`\`\`js
const hello = 'world';
console.log(hello);
\`\`\`

<span style="color:red">自带红色样式的文字</span>

![示例图片](https://example.com/cover.png)

> 引用块内容
`;

const DOC_C = `# 标点与链接测试

第一段结尾有标点，
第二段应该独立成段。

参考链接 https://example.com/Markdown_(软件） 正常显示。

中文标点转换：你好，世界！今天天气很好？是的，真的很好。

[带括号的链接](https://example.com/wiki/Python_(programming_language)) 和 [普通链接](https://example.com/page)。
`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const exe = findChromiumExe();
if (!exe) { console.log('FAIL no chromium_headless_shell found'); process.exit(1); }

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const pageErrors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (err) => pageErrors.push(String(err && err.message || err)));
  await page.goto(INDEX_URL);
  await page.waitForSelector('#preview', { timeout: 15000 });
  await sleep(600);

  const out = {};
  // Doc B: the built-in feature-tour sample (editor initial value, fresh profile).
  const docB = await page.evaluate(() => document.querySelector('#editor').value);
  const htmlB = await page.evaluate(() => window.getWechatHTML().html);
  out.docB_sample = { docSha: sha(docB), docLen: docB.length, sha: sha(htmlB), length: htmlB.length, html: htmlB };
  console.log('docB sample: docLen=%d htmlLen=%d sha=%s', docB.length, htmlB.length, sha(htmlB).slice(0, 12));

  await page.fill('#editor', DOC_A);
  await sleep(700);
  const htmlA = await page.evaluate(() => window.getWechatHTML().html);
  out.docA_table_code_style_img = { docSha: sha(DOC_A), docLen: DOC_A.length, sha: sha(htmlA), length: htmlA.length, html: htmlA };
  console.log('docA: htmlLen=%d sha=%s', htmlA.length, sha(htmlA).slice(0, 12));

  await page.fill('#editor', DOC_C);
  await sleep(700);
  const htmlC = await page.evaluate(() => window.getWechatHTML().html);
  out.docC_punct_urls = { docSha: sha(DOC_C), docLen: DOC_C.length, sha: sha(htmlC), length: htmlC.length, html: htmlC };
  console.log('docC: htmlLen=%d sha=%s', htmlC.length, sha(htmlC).slice(0, 12));

  if (pageErrors.length) console.log('pageerrors:', JSON.stringify(pageErrors));
  writeFileSync(OUT, JSON.stringify(out, null, 2), 'utf-8');
  console.log('baseline written to', OUT);
} finally {
  await browser.close();
}

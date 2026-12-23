#!/usr/bin/env python3
# 標題用的襯線字（Noto Serif TC Black，OFL 授權）只打包網站上出現過的字，分兩個檔放在 fonts/：
# title-*.woff2 是登入頁和大廳的標題，rest-*.woff2 是其他字，瀏覽器用到才會下載。內文直接用手機內建字型。
# bump.sh 會自動跑這支：文字沒有新字就不做事；有新字才重新下載字型，並改寫 index.html 裡的 @font-face。
import glob, hashlib, os, re, sys, urllib.parse, urllib.request
os.chdir(os.path.dirname(os.path.abspath(__file__)))
TITLE = '再一把就好今天坐哪桌？登入後開始玩朋友邀你打射龍門台灣麻將百家樂德州撲克大老二二十一點橋牌排行榜籌碼紀錄外觀我的每日服務條款更新了％：，、！（）'
UA = {'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read()
html = open('index.html', encoding='utf8').read()
text = re.sub(r'/\*fonts\*/.*?/\*end\*/', '', html, flags=re.S) + ''.join(open(f, encoding='utf8').read() for f in sorted(glob.glob('games/*.js')) if 'three.min' not in f)
text = re.sub(r'/\*.*?\*/', '', text, flags=re.S)
text = '\n'.join(re.sub(r'(^|\s)//.*$', '', l) for l in text.split('\n'))
ascii_ = {chr(i) for i in range(33, 127)}
title = ascii_ | set(TITLE)
rest = {c for c in text if ord(c) > 126 and not c.isspace() and ord(c) < 0xD800 or 0xF900 <= ord(c) <= 0xFFEF} - title
def rng(s):
    a, out = sorted(map(ord, s)), []
    for c in a:
        if out and out[-1][1] == c - 1: out[-1][1] = c
        else: out.append([c, c])
    return ','.join('U+%x' % x if x == y else 'U+%x-%x' % (x, y) for x, y in out)
css, keep = '', []
for name, chars in (('title', title), ('rest', rest)):
    s = ''.join(sorted(chars)); f = 'fonts/%s-%s.woff2' % (name, hashlib.sha1(s.encode()).hexdigest()[:8]); keep.append(f)
    if not os.path.exists(f):
        try:
            c = get('https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&text=' + urllib.parse.quote(s)).decode(); d = get(re.search(r'url\(([^)]+)\)', c)[1])
            assert d[:4] == b'wOF2'
        except Exception as e: sys.exit('標題字型沒更新（%s），新字會先用系統字型' % e)
        os.makedirs('fonts', exist_ok=True); open(f, 'wb').write(d); print('新字型', f, len(d) // 1024, 'KB')
    css += "@font-face{font-family:'Noto Serif TC';font-weight:700 900;font-display:swap;src:url(%s) format('woff2');unicode-range:%s}\n" % (f, rng(chars))
new = re.sub(r'/\*fonts\*/.*?/\*end\*/', lambda m: '/*fonts*/\n' + css + '/*end*/', html, flags=re.S)
if new != html: open('index.html', 'w', encoding='utf8').write(new)
for f in glob.glob('fonts/*.woff2'):
    if f not in keep: os.remove(f)

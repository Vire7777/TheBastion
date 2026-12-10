#!/usr/bin/env python3
"""Regenerate the English offline chapter assets from the author's supplied PDFs.

This is a development-only utility; PyMuPDF is not required at runtime.
The original PDFs are kept in reference/books/en/ and never shipped to the
browser at startup. The extracted chapter payloads contain only literal text.
"""
import json
import re
import hashlib
from pathlib import Path
import fitz

SRC = Path(__file__).resolve().parents[1]
SOURCES = [
    ('soupir-1','SOUPIR-1-EN.pdf','Soupir',1),
    ('soupir-2','SOUPIR-2-EN.pdf','Soupir II',2),
    ('soupir-3','SOUPIR-3-EN.pdf','Soupir III',3),
]
ASSETS = SRC/'assets/books/en'
CHAPTER_HEADER = re.compile(r'^Chapter\s+(\d+)\s*[—–-]\s*(.*)$', re.I)
ACT_HEADER = re.compile(r'^Act(?:e)?\s+([IVX]+)\s*[—–-]\s*(.+)$', re.I)


def tidy_lines(value):
    # A text block in these PDFs represents a paragraph; hard line breaks
    # inside a block are generally printed-line wrapping, not paragraph breaks.
    # Preserve wording, punctuation, quotations and deliberate standalone blocks.
    value = value.replace('\u200b','').replace('\ufeff','')
    lines = [re.sub(r'\s+', ' ', line).strip() for line in value.splitlines() if line.strip()]
    # Short repeated lines are intentional songs or verse, not PDF line wraps.
    if len(lines) > 1 and max(map(len, lines)) <= 32:
        return '\n'.join(lines)
    return ' '.join(lines).strip()


def content_blocks(page):
    for block in page.get_text('blocks', sort=True):
        if len(block) < 7 or block[6] != 0: continue
        s = tidy_lines(block[4])
        if not s: continue
        # Printed page numbers: centered close to lower page margin.
        if s.isdigit() and block[1] > page.rect.height * .82:
            continue
        yield s


def extract_one(slug, filename, title, volume):
    document = fitz.open(SRC/'reference/books/en'/filename)
    active = None
    act = None
    chapters=[]
    for p in range(2,len(document)):
        page=document[p]
        blocks=list(content_blocks(page))
        for b in blocks:
            m=ACT_HEADER.match(b.replace("\n", " "))
            if m:
                act={'number':m.group(1),'title':m.group(2)}
                continue
            m=CHAPTER_HEADER.match(b.replace("\n", " "))
            if m:
                number=int(m.group(1))
                if number != len(chapters)+1:
                    raise ValueError(f'{slug}: chapter sequence {number} after {len(chapters)}')
                active={'number':number,'title':m.group(2),'act':act,'pages':[p+1], 'paragraphs':[]}
                chapters.append(active)
                continue
            if active is None: raise ValueError(f'{slug}: unassigned text on {p+1}: {b[:50]}')
            if active['pages'][-1] != p+1:active['pages'].append(p+1)
            active['paragraphs'].append(b)
    ASSETS.joinpath(slug).mkdir(parents=True,exist_ok=True)
    desc=[]
    for chapter in chapters:
        number=chapter['number']
        body=chapter['paragraphs']
        if not body:raise ValueError(f'{slug}: empty chapter {number}')
        filename_js=f'{slug}/chapter-{number:02d}.js'
        payload={'chapter':number,'title':chapter['title'],'paragraphs':body}
        code=f'/* Official English text: {title}, chapter {number}; generated from source PDF. */\n'
        code+=f'window.SugarCube.setup.BookLibrary.registerChapter({json.dumps(slug)}, {number}, {json.dumps(payload,ensure_ascii=False,separators=(",",":"))});\n'
        (ASSETS/filename_js).write_text(code,'utf-8')
        desc.append({'number':number,'title':chapter['title'],'path':f'assets/books/en/{filename_js}',
                     'pages':[chapter['pages'][0],chapter['pages'][-1]],
                     'paragraphs':len(body),'characters':sum(len(x) for x in body)})
    return {'id':slug,'volume':volume,'title':title,'author':'Vivien René','language':'en',
            'cover':f'assets/books/covers/{slug}.png','source':filename,
            'sourceSHA256':hashlib.sha256((SRC/'reference/books/en'/filename).read_bytes()).hexdigest(),
            'chapters':desc}


def main():
    records=[extract_one(*row) for row in SOURCES]
    catalogue={'version':1,'books':records}
    target=SRC/'reference/books/en/catalogue.json'
    target.write_text(json.dumps(catalogue,indent=2,ensure_ascii=False)+'\n','utf-8')
    code='"use strict";\n/* Titles and chapter indices only. Novel text is loaded on demand. */\n'
    code+='setup.BookLibraryCatalog = '+json.dumps(records,ensure_ascii=False,separators=(',',':'))+';\n'
    (SRC/'javascript/10-core/12-book-library-catalogue.js').write_text(code,'utf-8')
    for book in records:
        print(book['title'],len(book['chapters']),'chapters',sum(c['characters'] for c in book['chapters']),'characters')
    print('TOTAL',sum(len(b['chapters']) for b in records),'chapters')

if __name__=='__main__':main()

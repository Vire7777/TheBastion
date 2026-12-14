import vm from "node:vm";
import crypto from "node:crypto";

export function registerBooksLibrary219Tests(h) {
    const { testAt, assert, fs, path, SRC, setup, State, context, reset } = h;
    const root = path.join(SRC, 'reference/books/en');
    const cat = JSON.parse(fs.readFileSync(path.join(root,'catalogue.json'),'utf8'));

    testAt(1240, 'v219: three official novels, original covers and both original language references are bundled', () => {
        assert.equal(setup.BookLibrary.books.length,3);
        assert.deepEqual(Array.from(setup.BookLibrary.books, b=>b.chapters.length),[14,15,15]);
        assert.equal(setup.BookLibrary.books.reduce((n,b)=>n+b.chapters.length,0),44);
        for(let i=1;i<=3;i++) {
            const book=setup.BookLibrary.books[i-1];
            assert(fs.existsSync(path.join(SRC,book.cover)),book.cover);
            assert(fs.existsSync(path.join(SRC,`reference/books/fr/SOUPIR-${i}-FR.docx`)));
            const pdf=path.join(root,`SOUPIR-${i}-EN.pdf`);
            assert(fs.existsSync(pdf));
            assert.equal(crypto.createHash('sha256').update(fs.readFileSync(pdf)).digest('hex'),cat.books[i-1].sourceSHA256);
        }
    });
    testAt(1241, 'v219: full 44 English chapters can be evaluated and match their catalogue without HTML markup', () => {
        let count=0, totalCharacters=0;
        for(const book of setup.BookLibrary.books) {
            for(const chapter of book.chapters) {
                let received=null;
                const script=fs.readFileSync(path.join(SRC,chapter.path),'utf8');
                vm.runInNewContext(script, {window:{SugarCube:{setup:{BookLibrary:{registerChapter(id,n,payload){received={id,n,payload};}}}}}}, {timeout:2000});
                assert(received,chapter.path);
                assert.equal(received.id,book.id);
                assert.equal(received.n,chapter.number);
                assert.equal(received.payload.title,chapter.title);
                assert.equal(received.payload.paragraphs.length,chapter.paragraphs);
                const text=received.payload.paragraphs.join('');
                assert.equal(text.length,chapter.characters);
                assert(!text.includes('<script>'), 'book text must be literal');
                totalCharacters+=text.length;count++;
            }
        }
        assert.equal(count,44);
        assert(totalCharacters>700000);
    });
    testAt(1242, 'v219: complete book II chapter seven included even though source contents omit it', () => {
        const book=setup.BookLibrary.book('soupir-2');
        assert.equal(book.chapters[6].number,7);
        assert(/war of the rondes/i.test(book.chapters[6].title));
        assert(/field of rondes/i.test(book.chapters[7].title));
    });
    testAt(1243, 'v219: reading progress is external to SugarCube saves and does not advance clock', () => {
        reset({day:4,hour:13,minute:30,stress:40});
        const before=JSON.stringify(State.variables);
        const data={};
        const original=context.localStorage;
        context.localStorage={getItem:key=>data[key]||null, setItem:(key,value)=>data[key]=String(value)};
        try {
            setup.BookLibrary.markPosition('soupir-1',3,0.37);
            assert.equal(setup.BookLibrary.position('soupir-1').chapter,3);
            assert.equal(setup.BookLibrary.position('soupir-1').scroll,0.37);
            setup.BookLibrary.markPosition('soupir-1',100,0.1);
            assert.equal(setup.BookLibrary.position('soupir-1').chapter,3);
            assert.equal(JSON.stringify(State.variables),before);
            assert(data[setup.BookLibrary.PROGRESS_KEY].includes('0.37'));
        } finally {context.localStorage=original;}
    });
    testAt(1244, 'v219: malformed reading positions do not crash, and font preference stays bounded', () => {
        const data={};
        const original=context.localStorage;
        context.localStorage={getItem:key=>data[key]||null,setItem:(key,value)=>data[key]=String(value)};
        try {
            data[setup.BookLibrary.PROGRESS_KEY]='not JSON';
            assert.equal(setup.BookLibrary.progress().fontSize,19);
            data[setup.BookLibrary.PROGRESS_KEY]=JSON.stringify({version:1,fontSize:999,positions:{'soupir-1':{chapter:300}}});
            assert.equal(setup.BookLibrary.progress().fontSize,28);
            assert.equal(setup.BookLibrary.position('soupir-1'),null);
            setup.BookLibrary.markPosition('soupir-1',1,99);
            assert.equal(setup.BookLibrary.position('soupir-1').scroll,1);
        } finally {context.localStorage=original;}
    });
    testAt(1245, 'v219: book assets are lazy-loaded, remain distinct from state, and are limited to two cached chapters', () => {
        assert(!setup.BookLibrary.books.some(b=>Object.hasOwn(b,'paragraphs')));
        const first={chapter:1,title:'Behind You',paragraphs:['Text']};
        const second={chapter:2,title:'The Dark',paragraphs:['Text']};
        const third={chapter:3,title:'The Night',paragraphs:['Text']};
        setup.BookLibrary._cache.clear();
        setup.BookLibrary.registerChapter('soupir-1',1,first);
        setup.BookLibrary.registerChapter('soupir-1',2,second);
        setup.BookLibrary.registerChapter('soupir-1',3,third);
        assert.equal(setup.BookLibrary._cache.size,2);
        assert(!setup.BookLibrary._cache.has('soupir-1:1'));
        assert(setup.BookLibrary._cache.has('soupir-1:3'));
        setup.BookLibrary._cache.clear();
    });
    testAt(1246, 'v219: encyclopedia interface localized in four languages, editions remain English', () => {
        const prior=context.settings.soupirLanguage;
        try {
            for(const [lang,menu] of [['English','Encyclopedia'],['Français','Encyclopédie'],['Español','Enciclopedia'],['Magyar','Enciklopédia']]) {
                context.settings.soupirLanguage=lang;
                assert.equal(setup.BookLibrary.text('menu'),menu);
                assert(setup.BookLibrary.summary('soupir-1').length>15);
            }
            assert(setup.BookLibrary.books.every(b=>b.language==='en'));
        } finally {context.settings.soupirLanguage=prior;}
    });
    testAt(1247, 'v219: library is behind age gate and never calls Engine.play or Story state mutators', () => {
        const src=fs.readFileSync(path.join(SRC,'javascript/10-core/13-book-library.js'),'utf8');
        assert(src.includes('requiresConfirmation()'));
        assert(!/Engine\.play\(|Navigation\.refresh\(|GameTime\.advance\(|State\.variables/.test(src));
        assert(src.includes('textContent ='));
        assert(src.includes('document.createElement("script")'));
        assert(src.includes('aria-modal'));
    });
}

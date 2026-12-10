/* v066 - the Library belongs to SugarCube's menu-core framed list. */
export function registerSidebarMenu066Tests(h) {
    const { testAt, assert, fs, path, SRC, setup } = h;
    let index = 25300;
    const test = (name, fn) => testAt(index++, `v066 sidebar menu: ${name}`, fn);
    const library = fs.readFileSync(path.join(SRC,'javascript/10-core/13-book-library.js'),'utf8');
    const achievements = fs.readFileSync(path.join(SRC,'javascript/10-core/19-achievements.js'),'utf8');
    const sidebar = fs.readFileSync(path.join(SRC,'styles/00-core/30-sidebar.css'),'utf8');
    const smoke = fs.readFileSync(path.join(SRC,'tests/browser-smoke-isolated.mjs'),'utf8');
    test('both entries target the framed UL instead of the outer menu', () => {
        assert(library.includes('menu.querySelector("#menu-core")'));
        assert(achievements.includes('menu.querySelector("#menu-core")'));
        assert(!library.includes('menu.appendChild(item)'));
        assert(!achievements.includes('menu.appendChild(item)'));
    });
    test('library always follows achievements with Options after it', () => {
        assert(library.includes('achievements.nextElementSibling'));
        assert(library.includes('list.insertBefore(item, settings)'));
        assert(achievements.includes('library.parentElement===list'));
        assert(achievements.includes('list.insertBefore(item,anchor)'));
    });
    test('trophy and book icons have explicit nonempty SVG masks', () => {
        for (const id of ['achievements','library']) {
            assert(sidebar.includes(`#menu-core #menu-item-${id} a::before`));
        }
        assert.equal((sidebar.match(/mask-image:\s*url\("data:image\/svg\+xml,/g) || []).length, 4);
        assert(sidebar.includes('background-color: currentColor'));
    });
    test('translatable labels and click handlers are retained', () => {
        assert(library.includes('setup.BookLibrary.open()'));
        assert(library.includes('setup.BookLibrary.text("menu")'));
        assert(achievements.includes('A.open()'));
        assert(achievements.includes('A.t("menu")'));
        for (const lang of ['fr','en','es','hu']) {
            assert(setup.Achievements.COPY[lang].menu);
        }
    });
    test('browser smoke asserts actual DOM, icon CSS and clickable library', () => {
        assert(smoke.includes('v066 SIDEBAR MENU BROWSER PASSED'));
        assert(smoke.includes('l.parentElement===list'));
        assert(smoke.includes('library.nextElementSibling === settings'));
        assert(smoke.includes('bookOpens'));
    });
    test('benchmark STANDARD V1 files remain available', () => {
        const standard = path.join(SRC,'tests/benchmark-standard-v1');
        assert(fs.existsSync(standard));
    });
}

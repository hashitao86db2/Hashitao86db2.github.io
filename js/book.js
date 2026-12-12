document.addEventListener('DOMContentLoaded', () => {
    const emojiCards = document.querySelectorAll('.interactive-gallery .emoji-card');
    const contentArea = document.getElementById('expanded-content-area');

    // =====================================================
    // ⚡️ 圖書館結構：國家 → 書本 → 頁
    //    pages 裡放的是 HTML 內容模板的 id，一個模板 = 一頁
    //    新增一頁：HTML 加一個模板，再把它的 id 加進那本書的 pages
    //    新增一本書：在那個國家的 books 裡多寫一行
    // =====================================================
    const library = [
        { id: 'story1', title: '龍與砂的國度-拉達娜娜', books: [
            { title: '行砂', pages: ['chapter1-1'] },
        ]},
        { id: 'story2', title: '東方的迷霧之境-拉提蜜', books: [
            { title: '踏霧', pages: ['chapter2-1', 'chapter2-2'] },
        ]},
        { id: 'story3', title: '神聖帝國-瓦涅茲', books: [] },
        { id: 'story4', title: '豐饒母神祝福之土-蘇嵐榭', books: [] },
        { id: 'story5', title: '風雪與貿易之港-穆奧', books: [] },
        { id: 'story6', title: '幽深險惡之地-庫纏', books: [] },
        { id: 'story7', title: '傳承與修行之境-魯奧莫卡', books: [] },
        { id: 'story8', title: '開拓科技之島-伊拉達', books: [
            { title: '一份維修報告', pages: ['chapter8-1'] },
        ]},
        { id: 'story9', title: '自由與民主之邦-利托歐', books: [
            { title: '獨立宣言', pages: ['chapter9-1'] },
        ]},
    ];

    let current = null; // 正在閱讀的 { country, book, index }，給鍵盤翻頁用

    // -----------------------------------------------------
    // 小工具
    // -----------------------------------------------------
    const el = (tag, cls, text) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    };

    const navBtn = (html, cls, onClick) => {
        const b = el('button', 'cute-nav-btn ' + cls);
        b.type = 'button';
        b.innerHTML = html;
        b.addEventListener('click', onClick);
        return b;
    };

    const show = node => {
        contentArea.innerHTML = '';
        node.style.opacity = 0;
        contentArea.appendChild(node);
        node.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => { node.style.opacity = 1; }, 50);
    };

    const setActiveCard = countryId => {
        emojiCards.forEach(c => c.classList.toggle('active', c.dataset.contentId === countryId));
    };

    // -----------------------------------------------------
    // 第一層：國家目錄（列出書本，樣式跟以前的目錄一樣）
    // -----------------------------------------------------
    const showCountry = country => {
        current = null;
        const box = el('div', 'template-box menu-box');
        box.appendChild(el('h4', 'menu-title', country.title));

        const list = el('ul', 'chapter-list');
        if (!country.books.length) {
            list.appendChild(el('li', null, '旅程還尚未紀錄..'));
        }
        country.books.forEach(book => {
            const li = el('li', null, book.title);
            li.addEventListener('click', () => showPage(country, book, 0));
            list.appendChild(li);
        });
        box.appendChild(list);
        show(box);
    };

    // -----------------------------------------------------
    // 第二層：閱讀頁（點書本直接打開第一頁）
    // -----------------------------------------------------
    const showPage = (country, book, index) => {
        const tpl = document.getElementById(book.pages[index]);
        let page;
        if (tpl) {
            page = tpl.cloneNode(true);
            page.removeAttribute('id');
        } else {
            page = el('div', 'template-box content-box book-content');
            page.appendChild(el('h4', 'book-title', '這一頁還是空白的…'));
        }

        let nav = page.querySelector('.chapter-nav');
        if (!nav) { nav = el('div', 'chapter-nav'); page.appendChild(nav); }
        nav.innerHTML = '';
        nav.appendChild(buildNav(country, book, index));

        current = { country, book, index };
        show(page);
    };

    const buildNav = (country, book, index) => {
        const bar = el('div', 'chapter-nav-buttons');
        const total = book.pages.length;
        const isLast = index === total - 1;

        // 左邊：返回目錄
        bar.appendChild(navBtn('<i class="bi bi-caret-left-fill"></i>返回目錄', 'back-to-menu',
            () => showCountry(country)));

        // 中間：上一頁 + 頁碼（只有一頁的書就不顯示）
        if (total > 1) {
            const middle = el('div', 'page-turn');
            if (index > 0) {
                middle.appendChild(navBtn('<i class="bi bi-caret-left"></i>上一頁', 'prev-page',
                    () => showPage(country, book, index - 1)));
            }
            middle.appendChild(el('span', 'page-indicator', (index + 1) + ' / ' + total));
            bar.appendChild(middle);
        }

        // 右邊：還有下一頁就「下一頁」，翻到底就只剩「下一本」
        if (!isLast) {
            bar.appendChild(navBtn('下一頁<i class="bi bi-caret-right-fill"></i>', 'next-page',
                () => showPage(country, book, index + 1)));
        } else {
            bar.appendChild(nextBookControl(country, book));
        }
        return bar;
    };

    // 最後一頁的「下一本」按鈕＋小框
    const nextBookControl = (country, book) => {
        const wrap = el('div', 'next-book-wrap');
        const nextBook = country.books[country.books.indexOf(book) + 1];
        const popup = el('div', 'next-book-popup');

        if (nextBook) {
            popup.appendChild(el('span', 'popup-label', '下一本'));
            const go = el('button', 'popup-book-link', '《' + nextBook.title + '》');
            go.type = 'button';
            go.addEventListener('click', () => showPage(country, nextBook, 0));
            popup.appendChild(go);
        } else {
            popup.appendChild(el('span', 'popup-empty', '書櫃已見底'));
        }

        const trigger = navBtn('下一本<i class="bi bi-caret-right-fill"></i>', 'next-book', e => {
            e.stopPropagation();
            popup.classList.toggle('show');
        });

        wrap.append(popup, trigger);
        return wrap;
    };

    // 點小框以外的地方就收起來
    document.addEventListener('click', e => {
        if (!e.target.closest('.next-book-wrap')) {
            document.querySelectorAll('.next-book-popup.show').forEach(p => p.classList.remove('show'));
        }
    });

    // 鍵盤 ← → 翻頁
    document.addEventListener('keydown', e => {
        if (!current) return;
        const { country, book, index } = current;
        if (e.key === 'ArrowRight' && index < book.pages.length - 1) showPage(country, book, index + 1);
        if (e.key === 'ArrowLeft' && index > 0) showPage(country, book, index - 1);
    });

    // -----------------------------------------------------
    // 上方國家標籤
    // -----------------------------------------------------
    emojiCards.forEach(card => {
        card.querySelector('summary').addEventListener('click', e => {
            e.preventDefault();

            if (card.classList.contains('active')) { // 再點一次就關閉
                setActiveCard(null);
                contentArea.innerHTML = '';
                current = null;
                return;
            }

            const country = library.find(c => c.id === card.dataset.contentId);
            if (!country) return;
            setActiveCard(country.id);
            showCountry(country);
        });
    });
});

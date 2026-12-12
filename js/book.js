document.addEventListener('DOMContentLoaded', () => {
    const emojiCards = document.querySelectorAll('.interactive-gallery .emoji-card');
    const contentArea = document.getElementById('expanded-content-area');

    // =====================================================
    // ⚡️ 圖書館結構：國家 → 書本 → 章節
    //    以後新增內容只要改這裡＋在 HTML 加章節模板
    //    chapters 裡放的是章節模板的 id（章節標題會自動讀模板裡的 .book-title）
    // =====================================================
    const library = [
        { id: 'story1', title: '龍與砂的國度-拉達娜娜', books: [
            { id: 'book1-1', title: '行砂', chapters: ['chapter1-1'] },
        ]},
        { id: 'story2', title: '東方的迷霧之境-拉提蜜', books: [
            { id: 'book2-1', title: '踏霧', chapters: ['chapter2-1', 'chapter2-2'] },
        ]},
        { id: 'story3', title: '神聖帝國-瓦涅茲', books: [] },
        { id: 'story4', title: '豐饒母神祝福之土-蘇嵐榭', books: [] },
        { id: 'story5', title: '風雪與貿易之港-穆奧', books: [] },
        { id: 'story6', title: '幽深險惡之地-庫纏', books: [] },
        { id: 'story7', title: '傳承與修行之境-魯奧莫卡', books: [] },
        { id: 'story8', title: '開拓科技之島-伊拉達', books: [
            { id: 'book8-1', title: '一份維修報告', chapters: ['chapter8-1'] },
        ]},
        { id: 'story9', title: '自由與民主之邦-利托歐', books: [
            { id: 'book9-1', title: '鋼鐵與灰燼之書', chapters: ['chapter9-1'] },
        ]},
    ];

    let current = null; // 正在閱讀的 { country, book, index }，給鍵盤翻頁用

    // -----------------------------------------------------
    // 小工具
    // -----------------------------------------------------
    const findCountry = id => library.find(c => c.id === id);
    const shortName = country => country.title.split('-').pop();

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

    const chapterTitle = id => {
        const tpl = document.getElementById(id);
        const h = tpl && tpl.querySelector('.book-title');
        return h ? h.textContent.trim() : '尚未紀錄的篇章';
    };

    const breadcrumb = parts => {
        const nav = el('div', 'library-breadcrumb');
        parts.forEach((p, i) => {
            if (i) nav.appendChild(el('span', 'crumb-sep', '›'));
            if (p.onClick) {
                const a = el('button', 'crumb-link', p.label);
                a.type = 'button';
                a.addEventListener('click', p.onClick);
                nav.appendChild(a);
            } else {
                nav.appendChild(el('span', 'crumb-current', p.label));
            }
        });
        return nav;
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
    // 第一層：國家書架（列出這個國家的書）
    // -----------------------------------------------------
    const showCountry = country => {
        current = null;
        const box = el('div', 'content-box menu-box');
        box.appendChild(el('h4', 'menu-title', country.title));

        if (!country.books.length) {
            box.appendChild(el('p', 'empty-shelf', '旅程還尚未紀錄..'));
            show(box);
            return;
        }

        const list = el('ul', 'chapter-list book-list'); // 沿用原本章節列表的樣式
        country.books.forEach(book => {
            const li = el('li', 'book-item');
            li.appendChild(el('i', 'bi bi-book'));
            li.appendChild(el('span', 'book-item-title', book.title));
            li.appendChild(el('span', 'book-item-count', book.chapters.length + ' 章'));
            li.addEventListener('click', () => showBook(country, book));
            list.appendChild(li);
        });
        box.appendChild(list);
        show(box);
    };

    // -----------------------------------------------------
    // 第二層：書本目錄（列出章節）
    // -----------------------------------------------------
    const showBook = (country, book) => {
        current = null;
        const box = el('div', 'content-box menu-box');
        box.appendChild(breadcrumb([
            { label: shortName(country), onClick: () => showCountry(country) },
            { label: book.title },
        ]));
        box.appendChild(el('h4', 'menu-title', book.title));

        const list = el('ul', 'chapter-list');
        book.chapters.forEach((id, i) => {
            const li = el('li', null, '第 ' + (i + 1) + ' 章　' + chapterTitle(id));
            li.addEventListener('click', () => showChapter(country, book, i));
            list.appendChild(li);
        });
        box.appendChild(list);
        show(box);
    };

    // -----------------------------------------------------
    // 第三層：章節內文（可翻頁）
    // -----------------------------------------------------
    const showChapter = (country, book, index) => {
        if (!book.chapters.length) { showBook(country, book); return; }

        const tpl = document.getElementById(book.chapters[index]);
        let page;
        if (tpl) {
            page = tpl.cloneNode(true);
            page.removeAttribute('id');
        } else {
            page = el('div', 'template-box content-box book-content');
            page.appendChild(el('h4', 'book-title', '這一頁還是空白的…'));
        }

        page.insertBefore(breadcrumb([
            { label: shortName(country), onClick: () => showCountry(country) },
            { label: book.title, onClick: () => showBook(country, book) },
            { label: '第 ' + (index + 1) + ' 章' },
        ]), page.firstChild);

        let nav = page.querySelector('.chapter-nav');
        if (!nav) { nav = el('div', 'chapter-nav'); page.appendChild(nav); }
        nav.innerHTML = '';
        nav.appendChild(buildChapterNav(country, book, index));

        current = { country, book, index };
        show(page);
    };

    const buildChapterNav = (country, book, index) => {
        const bar = el('div', 'chapter-nav-buttons');
        const total = book.chapters.length;

        const prev = navBtn('<i class="bi bi-caret-left-fill"></i>上一章', 'prev-chapter',
            () => showChapter(country, book, index - 1));
        prev.disabled = index === 0;
        bar.appendChild(prev);

        bar.appendChild(navBtn('<i class="bi bi-list-ul"></i>目錄', 'back-to-menu',
            () => showBook(country, book)));

        bar.appendChild(el('span', 'page-indicator', (index + 1) + ' / ' + total));

        if (index < total - 1) {
            bar.appendChild(navBtn('下一章<i class="bi bi-caret-right-fill"></i>', 'next-chapter',
                () => showChapter(country, book, index + 1)));
        } else {
            bar.appendChild(nextBookControl(country, book));
        }
        return bar;
    };

    // 最後一章的「下一本」按鈕＋小框
    const nextBookControl = (country, book) => {
        const wrap = el('div', 'next-book-wrap');
        const nextBook = country.books[country.books.indexOf(book) + 1];
        const popup = el('div', 'next-book-popup');

        if (nextBook) {
            popup.appendChild(el('span', 'popup-label', '下一本'));
            const go = el('button', 'popup-book-link', '《' + nextBook.title + '》');
            go.type = 'button';
            go.addEventListener('click', () => showChapter(country, nextBook, 0));
            popup.appendChild(go);
        } else {
            popup.classList.add('is-empty');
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
        if (e.key === 'ArrowRight' && index < book.chapters.length - 1) showChapter(country, book, index + 1);
        if (e.key === 'ArrowLeft' && index > 0) showChapter(country, book, index - 1);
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

            const country = findCountry(card.dataset.contentId);
            if (!country) return;
            setActiveCard(country.id);
            showCountry(country);
        });
    });
});

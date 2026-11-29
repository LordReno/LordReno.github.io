(() => {
    'use strict';
    // Optional metadata can be overridden on each card with data-subtitle,
    // data-skills, data-media, data-video, data-poster and data-link.
    // data-media and data-video accept comma-separated URLs.
    const extras = {
        'Project RAISE-UP': ['Responsible AI for Higher education in Europe', 'Generative AI, AI Ethics, Education, Research, Policy'],
        'Project Swim-360': ['SWIM-360 Multimodal Explainable AI for Holistic Swim Optimisation', 'AI, Computer Vision, Wearable Sensors, Biomechanics'],
        'JTELSS 2026': ['European Summer School on Technology Enhanced Learning', 'Educational Technology, Research, Collaboration'],
        'UNESCO - Youth Hackathon': ['TRUST · Tackling misinformation', 'Critical Thinking, AI Literacy, Education, Teamwork'],
        'EY Klimathon': ['First place · Intelligent tutoring concept', 'AI, Educational Technology, Innovation, Teamwork'],
        'ECER - Botball Robotics Tournament': ['Autonomous robotics challenge', 'Robotics, Programming, Autonomous Systems'],
        'Muzeum (Voluntary)': ['Educational activities and volunteering', 'Teaching, Presentation Design, Teamwork'],
        'Future Technologies Conference|2026': ['Speech synthesis and neurodivergence', 'Research, Text-to-Speech, Large Language Models'],
        'Intelligent Systems Conference': ['Neurodiverse communication and LLMs', 'Research, Large Language Models, AI', 'papers/PrePrint_SimulatingNeurodiverseCommunication.pdf'],
        'University of Malta Research Expo': ['PhD research presentation', 'Research, Academic Communication'],
        'Future Technologies Conference|2025': ['Ethics of AI in virtual reality', 'AI Ethics, Virtual Reality, Research', 'papers/PrePrint_EthicsVrPaper.pdf'],
        'Future Technologies Conference|2024': ['AI and learning engagement', 'AI, Educational Games, Research', 'papers/PrePrint_UserEngagement.pdf'],
        'University of Malta Gamejam|2023': ['Destined for Escape · Third place', 'Unity, Game Design, Enemy AI, Team Leadership'],
        'University of Malta Gamejam|2022': ['DABDA · Procedurally generated platformer', 'Unity, Programming, Procedural Generation'],
        'Roblox Developer Gamejam': ['First Contact · Team gamejam project', 'Roblox, Programming, Game Development, Teamwork'],
        'Roblox Inspire Gamejam': ['One Tool, Many Uses · Magnet-O', 'Roblox, Programming, Game Development'],
        'Be A Dog Simulator': ['Multiplayer open-world game', 'Roblox, Multiplayer, Gameplay Systems, Programming'],
        'Flex Your Obby Skills on Others': ['Endlessly generated obstacle course', 'Roblox, Procedural Generation, Team Leadership'],
        'Stairway to Heaven (Obby)': ['Randomised obstacle course and progression', 'Roblox, Procedural Generation, Programming, Team Leadership']
    };
    const cards = document.querySelectorAll('#portfolio .project-item, #games .project-item');
    if (!cards.length || typeof HTMLDialogElement === 'undefined') return;
    const make = (tag, cls, text) => {
        const el = document.createElement(tag);
        if (cls) el.className = cls;
        if (text !== undefined) el.textContent = text;
        return el;
    };
    const dialog = make('dialog', 'project-focus-dialog');
    dialog.setAttribute('aria-labelledby', 'project-focus-title');
    const close = make('button', 'project-focus-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close project details');
    const body = make('div', 'project-focus-body');
    dialog.append(close, body);
    document.body.append(dialog);
    let trigger;
    const safeURL = value => {
        try {
            const url = new URL(value, document.baseURI);
            return ['http:', 'https:'].includes(url.protocol) ? url : null;
        } catch { return null; }
    };
    function addVideo(media, value, poster) {
        const url = safeURL(value);
        if (!url) return;
        const host = url.hostname.replace(/^www\./, '');
        if (['youtube.com', 'youtu.be', 'm.youtube.com'].includes(host)) {
            const id = host === 'youtu.be' ? url.pathname.split('/')[1] : url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
            if (!id || !/^[\w-]{11}$/.test(id)) return;
            const play = make('button', 'project-video-play');
            play.type = 'button';
            const thumb = make('img');
            thumb.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
            thumb.alt = '';
            play.append(thumb, make('span', '', '▶ Play video'));
            play.addEventListener('click', () => {
                const frame = make('iframe');
                frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1';
                frame.title = 'Project video';
                frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
                frame.allowFullscreen = true;
                play.replaceWith(frame);
                frame.focus();
            });
            media.append(play);
        } else {
            const video = make('video');
            video.src = url.href;
            video.controls = true;
            video.preload = 'metadata';
            if (poster) video.poster = poster;
            media.append(video);
        }
    }
    function buildGallery(hero, card, data) {
        const items = [];
        if (data.image) items.push({ src: data.image.src, alt: data.image.alt || data.title, label: 'Main image' });
        (card.dataset.media || '').split(',').map(s => s.trim()).filter(Boolean).forEach((src, i) => {
            const url = safeURL(src);
            if (url) items.push({ src: url.href, alt: data.title + ' — image ' + (i + 1), label: 'Image ' + (i + 1) });
        });
        (card.dataset.video || '').split(',').map(s => s.trim()).filter(Boolean).forEach((src, i) => {
            const url = safeURL(src);
            if (url) {
                const host = url.hostname.replace(/^www\./, '');
                const id = host === 'youtu.be' ? url.pathname.split('/')[1] : url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
                const youtube = ['youtube.com', 'youtu.be', 'm.youtube.com'].includes(host);
                if (!youtube || (id && /^[\w-]{11}$/.test(id))) {
                    items.push({ video: url.href, src: youtube ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : card.dataset.poster || data.image?.src, label: 'Video ' + (i + 1) });
                }
            }
        });
        const wrapper = make('div', 'project-gallery');
        if (!items.length) return wrapper;
        const nav = make('div', 'project-gallery-nav');
        nav.setAttribute('role', 'group');
        nav.setAttribute('aria-label', 'Project media gallery');
        const track = make('div', 'project-gallery-track');
        const previous = make('button', 'project-gallery-arrow', '‹');
        const next = make('button', 'project-gallery-arrow', '›');
        previous.type = next.type = 'button';
        previous.setAttribute('aria-label', 'Previous media');
        next.setAttribute('aria-label', 'Next media');
        let active = 0;
        const buttons = items.map((item, i) => {
            const button = make('button', 'project-gallery-thumb');
            button.type = 'button';
            button.setAttribute('aria-label', item.label);
            if (item.src) {
                const image = make('img');
                image.src = item.src;
                image.alt = '';
                button.append(image);
            }
            if (item.video) button.append(make('span', '', '▶'));
            button.addEventListener('click', () => select(i));
            track.append(button);
            return button;
        });
        function select(index, scroll = true) {
            active = (index + items.length) % items.length;
            const item = items[active];
            // Replacing the preview also stops any previously playing video.
            hero.replaceChildren();
            if (item.video) addVideo(hero, item.video, card.dataset.poster || item.src);
            else {
                const image = make('img');
                image.src = item.src;
                image.alt = item.alt;
                hero.append(image);
            }
            buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
            if (scroll) {
                const button = buttons[active];
                track.scrollTo({ left: button.offsetLeft - track.offsetLeft - (track.clientWidth - button.offsetWidth) / 2, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            }
        }
        previous.addEventListener('click', () => select(active - 1));
        next.addEventListener('click', () => select(active + 1));
        nav.addEventListener('keydown', e => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                select(active + (e.key === 'ArrowRight' ? 1 : -1));
                buttons[active].focus({ preventScroll: true });
            }
        });
        if (items.length > 1) nav.append(previous, track, next);
        else nav.append(track);
        wrapper.append(nav);
        if (card.dataset.mediaNote) wrapper.append(make('p', 'project-gallery-note', card.dataset.mediaNote));
        select(0, false);
        return wrapper;
    }
    function open(card, data) {
        trigger = card;
        body.replaceChildren();
        const hero = make('div', 'project-focus-hero');
        const gallery = buildGallery(hero, card, data);
        const content = make('div', 'project-focus-content');
        const title = make('h2', '', data.title);
        title.id = 'project-focus-title';
        content.append(make('div', 'project-focus-eyebrow', data.category + ' · ' + data.date), title,
            make('div', 'project-focus-subtitle', card.dataset.subtitle || data.extra[0] || data.category));
        const description = make('div', 'project-focus-description');
        if (data.full) description.append(data.full.cloneNode(true));
        content.append(description);
        const skills = (card.dataset.skills || data.extra[1] || '').split(',').map(s => s.trim()).filter(Boolean);
        if (skills.length) {
            const chips = make('div', 'project-focus-skills');
            skills.forEach(s => chips.append(make('span', 'project-focus-chip', s)));
            content.append(make('h3', '', 'Skills & technologies'), chips);
        }
        const href = card.dataset.link || data.extra[2];
        const url = href && safeURL(href);
        if (url) {
            const link = make('a', 'project-focus-link', card.dataset.linkLabel || (data.extra[2] && !card.dataset.link ? 'Read research paper ↗' : 'View project ↗'));
            link.href = url.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            content.append(make('h3', '', 'Explore further'), link);
        }
        body.append(hero, gallery, content);
        dialog.showModal();
        dialog.scrollTop = 0;
        document.body.classList.add('project-dialog-open');
        close.focus();
    }
    cards.forEach(card => {
        const title = card.querySelector('h3')?.textContent.trim() || 'Project';
        const date = card.querySelector('.date')?.textContent.trim() || '';
        const category = card.closest('.projects')?.previousElementSibling?.textContent.trim() || 'Portfolio';
        const paragraph = card.querySelector('.details p');
        // Capture the original before truncating, including paragraph breaks.
        const data = { title, date, category, image: card.querySelector('.logo img'), full: paragraph?.cloneNode(true), extra: extras[title + '|' + date] || extras[title] || [] };
        if (paragraph) {
            const copy = paragraph.cloneNode(true);
            copy.querySelectorAll('br').forEach(br => br.replaceWith(' '));
            const chars = Array.from(copy.textContent.replace(/\s+/g, ' ').trim());
            paragraph.textContent = chars.length > 400 ? chars.slice(0, 397).join('').trimEnd() + '...' : chars.join('');
        }
        card.setAttribute('role', 'button');
        card.tabIndex = 0;
        card.setAttribute('aria-haspopup', 'dialog');
        card.setAttribute('aria-label', 'Explore ' + title + ' ' + date);
        card.querySelector('.details')?.append(make('span', 'project-open-hint', 'Explore project ↗'));
        card.addEventListener('click', e => { if (!e.target.closest('a,button')) open(card, data); });
        card.addEventListener('keydown', e => { if (e.target === card && ['Enter', ' '].includes(e.key)) { e.preventDefault(); open(card, data); } });
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
        body.replaceChildren();
        document.body.classList.remove('project-dialog-open');
        trigger?.focus();
    });
})();

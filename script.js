const themeToggle = document.getElementById('theme-toggle');
const themeLabel  = document.getElementById('theme-label');

function applyTheme(isDark) {
    document.body.classList.toggle('dark-theme', isDark);
    themeLabel.textContent = isDark ? '🌙 Нічна тема' : '☀️ Денна тема';
    themeToggle.checked = isDark;
}

function isNightTime() {
    const h = new Date().getHours();
    return h < 7 || h >= 21; // нічна: 21:00 – 07:00
}

const saved = localStorage.getItem('cv-theme');
applyTheme(saved !== null ? saved === 'dark' : isNightTime());

themeToggle.addEventListener('change', () => {
    const dark = themeToggle.checked;
    applyTheme(dark);
    localStorage.setItem('cv-theme', dark ? 'dark' : 'light');
});


const browserData = {
    'Платформа':           navigator.platform,
    'Браузер (UA)':        navigator.userAgent.slice(0, 72) + '…',
    'Мова браузера':       navigator.language,
    'Онлайн-статус':       navigator.onLine ? 'Так' : 'Ні',
    'Екран':               `${screen.width}×${screen.height} px`,
    'Часовий пояс':        Intl.DateTimeFormat().resolvedOptions().timeZone,
    'Дата відвідування':   new Date().toLocaleString('uk-UA'),
    'Кількість ядер CPU':  navigator.hardwareConcurrency || 'н/д',
};

// Записати в localStorage
Object.entries(browserData).forEach(([k, v]) => localStorage.setItem(k, v));

// Вивести у футер
const storageEl = document.getElementById('footer-storage');
Object.entries(browserData).forEach(([k, v]) => {
    const div = document.createElement('div');
    div.className = 'storage-item';
    div.innerHTML = `<span class="s-key">${k}</span><span class="s-val">${v}</span>`;
    storageEl.appendChild(div);
});


const VARIANT = 10;

fetch(`https://jsonplaceholder.typicode.com/posts/${VARIANT}/comments`)
    .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
    })
    .then(comments => {
        const hint = document.getElementById('comments-hint');
        if (hint) hint.remove();

        const container = document.getElementById('comments-container');
        comments.forEach(c => {
            const card = document.createElement('div');
            card.className = 'comment-card';
            card.innerHTML = `
                <div class="comment-name">${c.name}</div>
                <div class="comment-email">${c.email}</div>
                <div class="comment-body">${c.body}</div>
            `;
            container.appendChild(card);
        });
    })
    .catch(err => {
        const hint = document.getElementById('comments-hint');
        if (hint) hint.textContent = `Помилка завантаження: ${err.message}`;
    });


// ======= 4. Модальне вікно зворотного зв'язку (через 60 секунд) =======

const modal      = document.getElementById('feedback-modal');
const closeBtn   = document.getElementById('close-modal');
const feedbackFm = document.getElementById('feedback-form');

function openModal()  { modal.classList.add('active'); }
function closeModal() { modal.classList.remove('active'); }

// Показати через 1 хвилину
setTimeout(openModal, 60000);

// Закрити кнопкою
closeBtn.addEventListener('click', closeModal);

// Закрити кліком поза вікном
modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
});

// Надіслати форму через Formspree
feedbackFm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = feedbackFm.querySelector('.btn-submit');
    btn.textContent = 'Відправка…';
    btn.disabled = true;

    try {
        const res = await fetch(feedbackFm.action, {
            method: 'POST',
            body: new FormData(feedbackFm),
            headers: { 'Accept': 'application/json' },
        });
        if (res.ok) {
            closeModal();
            feedbackFm.reset();
            alert('Дякуємо! Повідомлення надіслано.');
        } else {
            alert('Помилка при відправці. Спробуйте ще раз.');
        }
    } catch {
        alert('Немає інтернет-з\'єднання.');
    } finally {
        btn.textContent = 'Відправити';
        btn.disabled = false;
    }
});

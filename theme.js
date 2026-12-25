try { const t = localStorage.getItem('insha-theme'); if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t; } catch (e) {}
document.documentElement.classList.add('js');

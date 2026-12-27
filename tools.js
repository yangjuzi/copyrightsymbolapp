const track = (event, params = {}) => window.gtag?.('event', event, params);
const yearNow = String(new Date().getFullYear());
document.querySelectorAll('[data-current-year]').forEach(el => el.textContent = yearNow);

const timers = new WeakMap();
function feedback(button, text) {
    clearTimeout(timers.get(button));
    button.dataset.feedback = text;
    timers.set(button, setTimeout(() => delete button.dataset.feedback, 1500));
}

async function copyValue(button, text, event, params) {
    if (button.disabled) return;
    button.disabled = true;
    document.getElementById('manual-copy')?.remove();
    let copied = false;
    try {
        await navigator.clipboard.writeText(text);
        copied = true;
    } catch {
        const field = document.createElement('textarea');
        field.readOnly = true;
        field.value = text;
        field.style.cssText = 'position:fixed;top:0;opacity:0';
        document.body.append(field);
        field.select();
        try { copied = document.execCommand('copy'); } catch {}
        field.remove();
        if (!copied) {
            const label = document.createElement('label');
            label.id = 'manual-copy';
            label.textContent = 'Copy unavailable. Select and copy manually:';
            field.style.cssText = 'display:block;width:100%;color:#111;border:1px solid #888';
            label.append(field);
            button.after(label);
            field.select();
        }
    }
    button.disabled = false;
    if (copied) {
        feedback(button, '✓ Copied!');
        document.getElementById('copy-status').textContent = 'Copied to clipboard';
        track(event, params);
    } else {
        delete button.dataset.feedback;
        track('copy_failed', {action: event});
    }
}

document.querySelectorAll('.copy-symbol-btn').forEach(button => {
    button.addEventListener('click', () => {
        const symbol = button.dataset.symbol;
        copyValue(button, symbol, 'copy_symbol', {symbol});
    });
});
document.querySelectorAll('[data-quick]').forEach(button => {
    button.onclick = () => copyValue(button, button.querySelector('code').textContent,
        button.dataset.quick === 'html' ? 'copy_html' : 'copy_notice', {variant: button.dataset.quick});
});

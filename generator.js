const byId = id => document.getElementById(id);
const form = byId('generator-form');
const results = byId('results-section');
const year = byId('year');
year.defaultValue = yearNow;

function renderNotice() {
    const range = (year.value.trim() || yearNow).match(/^((?:19|20)\d{2})(?:\s*[-–]\s*((?:19|20)\d{2}))?$/);
    const url = byId('url').value.trim();
    let error = '';
    if (!range || (range[2] && range[2] < range[1])) {
        error = 'Enter a year from 1900 to 2099 or an ascending range such as 2020–' + yearNow + '.';
    } else if (url && (!/^https?:\/\//i.test(url) || !byId('url').validity.valid)) {
        error = 'Enter a complete http:// or https:// address.';
    }
    byId('notice-error').textContent = error;
    results.classList.toggle('hidden', !!error);
    if (error) return false;
    const years = range[2] ? range[1] + '–' + range[2] : range[1];
    const holder = byId('name').value.trim() || 'Your Name';
    const statement = byId('statement');
    const suffix = statement.value ? '. ' + statement.selectedOptions[0].textContent + '.' : '';
    const text = '© ' + years + ' ' + holder + suffix;
    const preview = byId('preview-result');
    preview.textContent = text;
    if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.textContent = text;
        preview.replaceChildren(link);
    }
    byId('html-result').textContent = preview.innerHTML.replace('© ', '&copy; ');
    byId('plain-result').textContent = text;
    return true;
}

function generateCopyright() {
    if (!renderNotice()) return;
    results.scrollIntoView({behavior:'smooth', block:'nearest'});
    track('generate_notice');
}
form.noValidate = true;
form.oninput = renderNotice;
form.onsubmit = e => { e.preventDefault(); generateCopyright(); };
form.onreset = () => queueMicrotask(() => {
    document.querySelector('[data-tab="preview"]').click();
    renderNotice();
});
for (const type of ['preview','plain','html']) {
    const button = byId('copy-' + type);
    const html = type === 'html';
    button.textContent = html ? 'Copy HTML' : 'Copy Text';
    button.onclick = () => copyValue(button, byId(html ? 'html-result' : 'plain-result').textContent,
        html ? 'copy_html' : 'copy_notice');
}
renderNotice();

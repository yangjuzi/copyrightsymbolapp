const art = document.getElementById('art');
art.innerHTML = `
<div id="art-preview"><canvas aria-label="Symbol preview"></canvas></div>
<div id="art-controls">
<label>Symbol<select id="glyph"><option>©</option><option>®</option><option>™</option><option>℗</option><option>℠</option></select></label>
<label>Size<select id="pixels"><option>64</option><option>128</option><option>256</option><option selected>512</option><option>1024</option></select></label>
<label>Color<input type="color" id="ink" value="#111827"></label>
<label>Background<select id="paper"><option>Transparent</option><option>White</option></select></label>
<button id="save-png">Download PNG</button><button id="save-svg">Download SVG</button>
<p role="status" style="grid-column:1/-1"></p></div>`;
const canvas = art.querySelector('canvas');
const statusLine = art.querySelector('[role=status]');
let svgSource, fileBase;
function drawArt() {
    const [symbol, pixels, color, background] = Array.from(art.querySelectorAll('select,input'), el => el.value);
    const size = Number(pixels);
    const white = background === 'White';
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (white) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0,0,size,size);
    }
    ctx.scale(size/1000,size/1000);
    ctx.font = '800px Arial, sans-serif';
    const m = ctx.measureText(symbol);
    const x = 500 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight)/2;
    const y = 500 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)/2;
    ctx.fillStyle = color;
    ctx.fillText(symbol,x,y);
    svgSource = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1000 1000">
${white ? '<rect width="1000" height="1000" fill="white"/>' : ''}
<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="800" fill="${color}">${symbol}</text></svg>`;
    fileBase = ['copyright','registered','trademark','sound-recording','service-mark'][art.querySelector('select').selectedIndex] + '-' + size;
    statusLine.textContent = white && color === '#ffffff' ? 'White on white will be invisible.' : '';
}
art.oninput = drawArt;
drawArt();
function saveArt(blob, filename) {
    if (!blob) {
        statusLine.textContent = 'Could not create image. Try a smaller size.';
        return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    statusLine.textContent = 'Download requested: ' + filename;
    track('download_' + filename.split('.').pop(), {variant:'custom'});
}
art.querySelector('#save-png').onclick = () => {
    const filename = fileBase + '.png';
    canvas.toBlob(blob => saveArt(blob, filename));
};
art.querySelector('#save-svg').onclick = () => saveArt(new Blob([svgSource], {type:'image/svg+xml'}), fileBase + '.svg');

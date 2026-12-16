const preview = document.getElementById('feature-preview');
const previewImage = document.getElementById('feature-preview-image');
const previewTitle = document.getElementById('feature-preview-title');
let opener = null;

for (const button of document.querySelectorAll('[data-feature-preview]')) {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    if (!image.complete || !image.naturalWidth) return;
    opener = button;
    previewTitle.textContent = image.alt;
    previewImage.src = image.currentSrc;
    previewImage.alt = image.alt;
    preview.showModal();
  });
}

preview.addEventListener('click', event => {
  if (event.target === preview) preview.close();
});
preview.addEventListener('close', () => {
  previewImage.removeAttribute('src');
  opener?.focus();
  opener = null;
});

// Offline play is optional. Only the game assets are cached.
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('Offline play unavailable', e));
  const button = document.getElementById('installBtn');
  const help = document.getElementById('installHelp');
  let install;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const apple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  button.hidden = standalone || !apple;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    install = e;
    button.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    button.hidden = help.hidden = true;
  });
  button.onclick = async () => {
    if (install) {
      await install.prompt();
      install = null;
      button.hidden = true;
    } else {
      help.textContent = 'Dalam Safari, pilih Kongsi → Tambah ke Skrin Utama.';
      help.hidden = !help.hidden;
    }
  };
}

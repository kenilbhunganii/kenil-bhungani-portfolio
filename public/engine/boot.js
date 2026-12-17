window.__P = JSON.parse(document.getElementById('__p').textContent);
// No WebGL, or a very constrained device: fall back to the engine's own document layout.
(function () {
  try {
    var c = document.createElement('canvas');
    if (!(c.getContext('webgl2') || c.getContext('webgl'))) document.documentElement.classList.add('no-webgl');
  } catch { document.documentElement.classList.add('no-webgl'); }
})();

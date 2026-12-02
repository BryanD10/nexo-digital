(() => {
  const visual = document.querySelector('.launch-visual');
  if (!visual || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
  let scheduled = false;
  let x = 0, y = 0;
  visual.addEventListener('pointermove', (event) => {
    const box = visual.getBoundingClientRect();
    x = ((event.clientX - box.left) / box.width - .5) * 5;
    y = -((event.clientY - box.top) / box.height - .5) * 4;
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      visual.style.setProperty('--tilt-x', x.toFixed(2) + 'deg');
      visual.style.setProperty('--tilt-y', y.toFixed(2) + 'deg');
      scheduled = false;
    });
  });
  visual.addEventListener('pointerleave', () => {
    x = 0; y = 0;
    visual.style.setProperty('--tilt-x', '0deg');
    visual.style.setProperty('--tilt-y', '0deg');
  });
})();

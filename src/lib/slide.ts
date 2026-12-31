// Slides one auth page over the other. Falls back to a normal page change.
export function slide(router: { push: (u: string) => void }, url: string, dir: 'up' | 'down') {
  const doc = document as any;
  if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    router.push(url);
    return;
  }
  doc.documentElement.dataset.dir = dir;
  const old = document.querySelector('.auth');
  doc.startViewTransition(
    () =>
      new Promise<void>((done) => {
        router.push(url);
        const start = Date.now();
        const wait = () => {
          if (!old?.isConnected || Date.now() - start > 3000) done();
          else setTimeout(wait, 20);
        };
        wait();
      })
  );
}

/*
 * "On this page" table of contents (articles, cheatsheets): marks the section being read
 * with aria-current="location". Without JavaScript, it stays a plain list of links.
 *
 * Current section: the last one whose heading has passed the top of the screen (96 px threshold,
 * so that a click in the table of contents, which puts the heading at 24 px, lights up the target
 * section even when it is short and the next one shows just below it).
 * At the bottom of the page, the last section, so that a short section ("Notes") can light up.
 */

function setupTocSpy(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.side .toc a[href^="#"]')];
  const items = links
    .map((link) => ({ link, target: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
    .filter((item): item is { link: HTMLAnchorElement; target: HTMLElement } => item.target !== null);
  if (items.length === 0) {
    return;
  }

  let current: HTMLAnchorElement | undefined;
  let scheduled = false;

  const update = () => {
    scheduled = false;
    const threshold = 96;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

    let active: HTMLAnchorElement | undefined;
    if (atBottom) {
      active = items[items.length - 1].link;
    } else {
      for (const { link, target } of items) {
        if (target.getBoundingClientRect().top <= threshold) {
          active = link;
        } else {
          break;
        }
      }
    }

    if (active === current) {
      return;
    }
    current?.removeAttribute('aria-current');
    active?.setAttribute('aria-current', 'location');
    current = active;
  };

  const schedule = () => {
    if (scheduled) {
      return;
    }
    scheduled = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  // Mermaid diagrams and the fields of commands with variables change the page height.
  new ResizeObserver(schedule).observe(document.body);
  update();
}

setupTocSpy();

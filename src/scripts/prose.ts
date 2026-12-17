/*
 * Améliorations du contenu Markdown, côté client :
 * - commandes avec variables (cheatsheets) : chaque <nom> devient un champ dans la commande ;
 * - boutons « copier » des blocs de code (la commande complétée pour les blocs à variables) ;
 * - schémas Mermaid, chargés seulement si la page en contient,
 *   aux couleurs du site et redessinés quand le thème change.
 */

const labels = {
  fr: {
    copy: 'copier',
    done: 'copié ✓',
    aria: 'Copier le code',
    ariaVars: 'Copier la commande avec vos valeurs',
    tip: 'Clique pour saisir ta valeur',
    example: 'ex.',
  },
  en: {
    copy: 'copy',
    done: 'copied ✓',
    aria: 'Copy code',
    ariaVars: 'Copy the command with your values',
    tip: 'Click to type your value',
    example: 'e.g.',
  },
};
const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';

/* ---------- Commandes avec variables ---------- */

function setupVariables(): void {
  const blocks = document.querySelectorAll<HTMLElement>('.cb[data-vars]');
  if (blocks.length === 0) {
    return;
  }

  // One tooltip for the page, shown on hover and on keyboard focus.
  const tip = document.createElement('div');
  tip.className = 'v-tip';
  tip.id = 'v-tip';
  tip.setAttribute('role', 'tooltip');
  tip.textContent = labels[lang].tip;
  tip.hidden = true;
  document.body.append(tip);

  const showTip = (field: HTMLInputElement) => {
    tip.textContent = `${labels[lang].tip} (${labels[lang].example} ${field.dataset.example})`;
    tip.hidden = false;
    const box = field.getBoundingClientRect();
    const left = box.left + box.width / 2 - tip.offsetWidth / 2;
    tip.style.left = `${Math.max(8, Math.min(left, innerWidth - tip.offsetWidth - 8))}px`;
    tip.style.top = `${box.top - tip.offsetHeight - 8}px`;
  };
  const hideTip = () => {
    tip.hidden = true;
  };
  addEventListener('scroll', hideTip, { passive: true });
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      hideTip();
    }
  });

  blocks.forEach((block) => {
    const vars: { name: string; placeholder: string }[] = JSON.parse(block.dataset.vars ?? '[]');

    vars.forEach((v) => {
      // Every <name> of the command becomes a field; fields of the same name stay in sync.
      const fields = [...block.querySelectorAll<HTMLElement>(`.v[data-var="${CSS.escape(v.name)}"]`)].map((slot) => {
        const field = document.createElement('input');
        field.type = 'text';
        field.className = 'v-input';
        field.dataset.var = v.name;
        field.dataset.example = v.placeholder;
        field.placeholder = `<${v.name}>`;
        if (/^\d+$/.test(v.placeholder)) {
          field.inputMode = 'numeric';
        }
        field.autocomplete = 'off';
        field.spellcheck = false;
        field.setAttribute('aria-label', v.name);
        field.setAttribute('aria-describedby', tip.id);
        slot.replaceWith(field);
        return field;
      });

      // Field width follows its content, in characters of the code font.
      const resize = (field: HTMLInputElement) => {
        field.style.width = `calc(${field.value.length || v.name.length + 2}ch + 4px)`;
      };

      fields.forEach((field) => {
        resize(field);
        field.addEventListener('input', () => {
          hideTip();
          fields.forEach((other) => {
            if (other !== field) {
              other.value = field.value;
            }
            resize(other);
          });
        });
        field.addEventListener('mouseenter', () => {
          if (document.activeElement !== field) {
            showTip(field);
          }
        });
        field.addEventListener('mouseleave', hideTip);
        field.addEventListener('focus', () => {
          if (!field.value && field.matches(':focus-visible')) {
            showTip(field);
          }
        });
        field.addEventListener('blur', hideTip);
      });
    });

    block.querySelector('[data-copy]')?.setAttribute('data-copy-label', labels[lang].ariaVars);
  });
}

/* ---------- Copier ---------- */

function setupCopyButtons(): void {
  document.querySelectorAll<HTMLButtonElement>('.cb [data-copy]').forEach((button) => {
    const code = button.closest('.cb')?.querySelector('pre code');
    if (!code || !navigator.clipboard) {
      return;
    }

    button.textContent = labels[lang].copy;
    button.setAttribute('aria-label', button.dataset.copyLabel ?? labels[lang].aria);
    button.setAttribute('aria-live', 'polite');
    button.hidden = false;

    let timer: number | undefined;
    button.addEventListener('click', async () => {
      // Le « $ » des commandes n'est pas copié.
      const clone = code.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('.prompt').forEach((el) => el.remove());
      // Fields: their value, or <name> while empty.
      clone.querySelectorAll<HTMLInputElement>('.v-input').forEach((el) => {
        const field = code.querySelector<HTMLInputElement>(`.v-input[data-var="${CSS.escape(el.dataset.var ?? '')}"]`);
        el.replaceWith(field?.value.trim() || `<${el.dataset.var}>`);
      });
      try {
        await navigator.clipboard.writeText(clone.textContent ?? '');
      } catch {
        return;
      }
      button.textContent = labels[lang].done;
      button.classList.add('is-done');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        button.textContent = labels[lang].copy;
        button.classList.remove('is-done');
      }, 1500);
    });
  });
}

/* ---------- Mermaid ---------- */

async function setupDiagrams(): Promise<void> {
  const blocks = document.querySelectorAll<HTMLElement>('pre > code.language-mermaid');
  if (blocks.length === 0) {
    return;
  }

  // Remplace chaque bloc de code par un conteneur (cadre + zone défilante) qui garde la source.
  const diagrams = [...blocks].map((code) => {
    const frame = document.createElement('div');
    frame.className = 'diagram';
    const figure = document.createElement('div');
    figure.className = 'diagram-scroll';
    figure.dataset.source = code.textContent ?? '';
    frame.append(figure);
    code.parentElement!.replaceWith(frame);

    // Ombre à gauche / à droite quand une partie du schéma est cachée de ce côté.
    const updateEdges = () => {
      const max = figure.scrollWidth - figure.clientWidth;
      frame.classList.toggle('more-left', figure.scrollLeft > 1);
      frame.classList.toggle('more-right', figure.scrollLeft < max - 1);
    };
    figure.addEventListener('scroll', updateEdges, { passive: true });
    new ResizeObserver(updateEdges).observe(figure);
    return figure;
  });

  const { default: mermaid } = await import('mermaid');
  let renderCount = 0;

  const render = async () => {
    const css = getComputedStyle(document.documentElement);
    const v = (name: string) => css.getPropertyValue(name).trim();
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      fontFamily: v('--code'),
      // Taille réelle (lisible) plutôt que réduite à la largeur : le conteneur défile si besoin.
      flowchart: { useMaxWidth: false, nodeSpacing: 28, rankSpacing: 32, diagramPadding: 4 },
      themeVariables: {
        fontFamily: v('--code'),
        fontSize: '13px',
        background: v('--surface'),
        primaryColor: v('--bg'),
        primaryTextColor: v('--fg'),
        primaryBorderColor: v('--line'),
        secondaryColor: v('--bg'),
        tertiaryColor: v('--surface'),
        lineColor: v('--muted'),
        textColor: v('--fg'),
        edgeLabelBackground: v('--surface'),
        clusterBkg: v('--surface'),
        clusterBorder: v('--line'),
      },
    });
    for (const figure of diagrams) {
      try {
        const { svg } = await mermaid.render(`mermaid-${++renderCount}`, figure.dataset.source ?? '');
        figure.innerHTML = svg;
      } catch {
        figure.textContent = figure.dataset.source ?? '';
      }
      figure.dispatchEvent(new Event('scroll'));
    }
  };

  await render();

  // Thème modifié (menu, raccourci, appareil en mode « auto ») : on redessine.
  new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

setupVariables();
setupCopyButtons();
setupDiagrams();

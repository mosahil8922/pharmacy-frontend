import { AfterViewInit, Directive, DoCheck, ElementRef, OnDestroy, inject } from '@angular/core';

@Directive({
  selector: 'select',
})
export class SelectMenu implements AfterViewInit, DoCheck, OnDestroy {
  private static current: SelectMenu | null = null;

  private readonly select = inject(ElementRef<HTMLSelectElement>).nativeElement;
  private readonly button = document.createElement('button');
  private readonly label = document.createElement('span');
  private menu: HTMLDivElement | null = null;
  private activeIndex = 0;
  private signature = '';

  private readonly onDocumentClick = (event: MouseEvent) => {
    if (!this.menu) {
      return;
    }
    const target = event.target;
    if (target instanceof Node && (this.menu.contains(target) || this.button.contains(target))) {
      return;
    }
    this.close();
  };

  private readonly onViewportChange = () => {
    if (this.menu) {
      this.placeMenu();
    }
  };

  ngAfterViewInit(): void {
    this.select.classList.add('app-select-native');
    this.select.tabIndex = -1;
    this.select.setAttribute('aria-hidden', 'true');
    this.button.type = 'button';
    this.button.className = 'app-select__button';
    this.button.setAttribute('aria-haspopup', 'listbox');
    this.button.setAttribute('aria-expanded', 'false');
    this.label.className = 'app-select__label';
    this.button.append(this.label);
    this.select.after(this.button);

    this.button.addEventListener('click', this.onButtonClick);
    this.button.addEventListener('keydown', this.onButtonKey);
    this.sync();
  }

  ngDoCheck(): void {
    if (this.button.isConnected) {
      this.sync();
    }
  }

  ngOnDestroy(): void {
    this.close();
    this.button.remove();
    this.select.classList.remove('app-select-native');
    this.select.removeAttribute('aria-hidden');
  }

  private readonly onButtonClick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (this.select.disabled) {
      return;
    }
    if (this.menu) {
      this.close();
      return;
    }
    this.open();
  };

  private readonly onButtonKey = (event: KeyboardEvent) => {
    if (this.select.disabled) {
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.menu) {
        this.open();
      } else if (event.key === 'Enter' || event.key === ' ') {
        this.choose(this.activeIndex);
      } else {
        this.move(1);
      }
      return;
    }
    if (!this.menu) {
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.move(-1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      this.button.focus();
    }
  };

  private sync(): void {
    const options = [...this.select.options];
    const signature = `${this.select.disabled}|${this.select.selectedIndex}|${options
      .map((option) => `${option.value}:${option.text}:${option.disabled}`)
      .join('|')}`;
    if (signature === this.signature) {
      return;
    }
    this.signature = signature;
    const selected = options[this.select.selectedIndex];
    this.label.textContent = selected?.text ?? '';
    this.button.disabled = this.select.disabled;
    this.button.classList.toggle('is-placeholder', !selected?.value);
    const fieldName =
      this.select.getAttribute('aria-label') ||
      this.select.closest('label')?.querySelector('span')?.textContent?.trim() ||
      'Select';
    this.button.setAttribute('aria-label', `${fieldName}: ${this.label.textContent}`);
    if (this.menu) {
      this.renderMenu();
    }
  }

  private open(): void {
    if (SelectMenu.current && SelectMenu.current !== this) {
      SelectMenu.current.close();
    }
    SelectMenu.current = this;
    this.activeIndex = Math.max(0, this.select.selectedIndex);
    this.menu = document.createElement('div');
    this.menu.className = 'app-select__menu';
    this.menu.setAttribute('role', 'listbox');
    this.menu.addEventListener('keydown', this.onButtonKey);
    document.body.append(this.menu);
    this.button.setAttribute('aria-expanded', 'true');
    this.renderMenu();
    this.placeMenu();
    document.addEventListener('click', this.onDocumentClick, true);
    window.addEventListener('resize', this.onViewportChange);
    window.addEventListener('scroll', this.onViewportChange, true);
    this.button.focus();
  }

  private close(): void {
    this.menu?.remove();
    this.menu = null;
    this.button.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', this.onDocumentClick, true);
    window.removeEventListener('resize', this.onViewportChange);
    window.removeEventListener('scroll', this.onViewportChange, true);
    if (SelectMenu.current === this) {
      SelectMenu.current = null;
    }
  }

  private renderMenu(): void {
    if (!this.menu) {
      return;
    }
    this.menu.replaceChildren();
    [...this.select.options].forEach((option, index) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'app-select__option';
      item.setAttribute('role', 'option');
      item.textContent = option.text;
      item.disabled = option.disabled;
      item.classList.toggle('is-selected', index === this.select.selectedIndex);
      item.classList.toggle('is-active', index === this.activeIndex);
      item.setAttribute('aria-selected', index === this.select.selectedIndex ? 'true' : 'false');
      item.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        this.choose(index);
      });
      this.menu?.append(item);
    });
  }

  private move(step: number): void {
    const count = this.select.options.length;
    if (count === 0) {
      return;
    }
    this.activeIndex = (this.activeIndex + step + count) % count;
    this.renderMenu();
    this.menu?.children.item(this.activeIndex)?.scrollIntoView({ block: 'nearest' });
  }

  private choose(index: number): void {
    const option = this.select.options.item(index);
    if (!option || option.disabled) {
      return;
    }
    if (this.select.selectedIndex !== index) {
      this.select.selectedIndex = index;
      this.select.dispatchEvent(new Event('input', { bubbles: true }));
      this.select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    this.signature = '';
    this.sync();
    this.close();
    this.button.focus();
  }

  private placeMenu(): void {
    if (!this.menu) {
      return;
    }
    const rect = this.button.getBoundingClientRect();
    const width = Math.max(rect.width, 12 * 16);
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
    this.menu.style.width = `${width}px`;
    this.menu.style.left = `${left}px`;
    const height = this.menu.offsetHeight;
    const below = rect.bottom + 6;
    const top =
      below + height > window.innerHeight - 8 ? Math.max(8, rect.top - height - 6) : below;
    this.menu.style.top = `${top}px`;
  }
}

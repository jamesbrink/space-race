import type { ModelDef } from '../types.ts';
import { kbd, which } from '../util/keys.ts';
import type { Scope } from '../util/scope.ts';

type Route = NonNullable<ModelDef['seats']>[number]['passage'];

/** A hand-over-hand gallery inspection. The range is also the touch control. */
export class Passage {
  private route: Route;
  private readonly held = new Set<number>();
  private readonly control = document.createElement('div');
  private readonly slider = document.createElement('input');
  private readonly place = document.createElement('span');

  constructor(
    scope: Scope,
    private readonly bar: HTMLElement,
    private readonly move: (distance: number) => void,
  ) {
    this.control.className = 'passage';
    this.control.innerHTML = `<small>${kbd('gallery.transfer')} In / back</small>`;
    this.slider.type = 'range';
    this.slider.min = '0';
    this.slider.step = '0.01';
    this.slider.setAttribute('aria-label', 'Distance into station');
    this.control.prepend(this.place, this.slider);
    scope.on(this.slider, 'input', () => this.go(this.slider.valueAsNumber));
    scope.on(window, 'keyup', (e) => this.held.delete(which(e, 'gallery.transfer')), true);
    scope.on(window, 'blur', () => this.held.clear());
  }
  show(route: Route): void {
    if (route !== this.route) {
      this.held.clear();
      this.route = route;
      this.control.remove();
      if (route) {
        this.slider.max = String(route.length);
        this.go(0);
      }
    }
    if (!route) return;
    if (!this.control.isConnected) this.bar.prepend(this.control);
    const leave = this.bar.querySelector<HTMLButtonElement>('[data-unseat]');
    if (leave) {
      leave.innerHTML = `${kbd('gallery.back')} Exit`;
      leave.title = 'Return to the outside view';
    }
  }
  press(e: KeyboardEvent): boolean {
    const i = which(e, 'gallery.transfer');
    if (!this.route || i < 0) return false;
    e.preventDefault();
    e.stopImmediatePropagation();
    this.held.add(i);
    return true;
  }
  tick(dt: number): void {
    const sign = Number(this.held.has(0)) - Number(this.held.has(1));
    if (sign) this.go(this.slider.valueAsNumber + sign * Math.min(dt, 0.1) * 1.15);
  }
  private go(at: number): void {
    if (!this.route) return;
    this.slider.valueAsNumber = at;
    const metres = this.slider.valueAsNumber;
    let name = '';
    for (const stop of this.route.stops) if (stop.at <= metres) name = stop.name;
    this.place.textContent = name;
    this.slider.setAttribute('aria-valuetext', `${name}, ${metres.toFixed(1)} metres`);
    this.move(metres);
  }
}

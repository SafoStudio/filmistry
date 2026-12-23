import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-ticket-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 88 42" preserveAspectRatio="none">
      <path
        class="ticket-body"
        d="M8 1H80L87 8V15C79 15 79 27 87 27V34L80 41H8L1 34V27C9 27 9 15 1 15V8Z"
        vector-effect="non-scaling-stroke"
      />
      <path class="ticket-edge" d="M11 5H77M11 37H77" vector-effect="non-scaling-stroke" />
    </svg>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      z-index: -1;
      display: block;
      pointer-events: none;
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.45));
    }

    .ticket-body {
      fill: var(--ticket-fill, #1c1c1c);
      stroke: var(--ticket-stroke, #6b6b6b);
      stroke-width: 1px;
      transition:
        fill 0.2s ease,
        stroke 0.2s ease;
    }

    .ticket-edge {
      fill: none;
      stroke: var(--ticket-edge, #414141);
      stroke-width: 0.75px;
    }

    @media (prefers-reduced-motion: reduce) {
      .ticket-body {
        transition: none;
      }
    }
  `,
})
export class TicketFrame {}

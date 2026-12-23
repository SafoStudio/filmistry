import { Component, output } from '@angular/core';
import { Icon } from '../icon/icon';
import { TicketFrame } from '../ticket-frame/ticket-frame';

@Component({
  selector: 'app-page-curl',
  imports: [Icon, TicketFrame],
  templateUrl: './page-curl.html',
  styleUrl: './page-curl.scss',
})
export class PageCurl {
  close = output<void>();
}

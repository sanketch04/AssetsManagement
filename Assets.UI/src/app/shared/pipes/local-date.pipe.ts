import { Pipe, PipeTransform } from '@angular/core';
import { formatLocalDate } from '../utils/date.util';

@Pipe({
  name: 'localDate',
  standalone: true,
})
export class LocalDatePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    return formatLocalDate(value) || '—';
  }
}

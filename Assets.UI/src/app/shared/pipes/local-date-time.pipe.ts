import { Pipe, PipeTransform } from '@angular/core';
import { formatLocalDateTime } from '../utils/date.util';

@Pipe({
  name: 'localDateTime',
  standalone: true,
})
export class LocalDateTimePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    return formatLocalDateTime(value) || '—';
  }
}

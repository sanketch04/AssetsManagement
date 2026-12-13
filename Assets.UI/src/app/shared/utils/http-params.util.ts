import { HttpParams } from '@angular/common/http';

export function buildHttpParams(filter?: object): HttpParams {
  let params = new HttpParams();
  if (!filter) {
    return params;
  }

  for (const [key, value] of Object.entries(filter)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    params = params.set(key, String(value));
  }

  return params;
}

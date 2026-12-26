// Browser-safe helpers for dashboard notices and empty states.
export function hasRecords(data) {
  return Boolean(data?.stream?.length||data?.vacancies?.length||data?.applications?.length||data?.runs?.length);
}

export function searchNotice(status) {
  if(status==='draft')return 'draft';
  if(status==='paused')return 'pause';
  return null;
}

export function emptyKey(data,viewCount) {
  if(viewCount)return null;
  return hasRecords(data)?'empty':'blank';
}

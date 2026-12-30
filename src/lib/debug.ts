/** Mở app với ?debug=1 trước dấu # để thấy các màn thử. */
export const isDebug = (): boolean =>
  new URLSearchParams(window.location.search).get('debug') === '1';

/** Links to other sites get their own tab, so the camera roll stays open. Email opens in place. */
export const newTab = (url: string) =>
  /^https?:/.test(url) ? { target: '_blank', rel: 'noreferrer' } : {}

export function startSnapshotPolling(refresh: () => void, page: EventTarget & { hidden: boolean } = document) {
  const refreshIfVisible = () => {
    if (!page.hidden) refresh();
  };
  const timer = setInterval(refreshIfVisible, 60_000);
  page.addEventListener('visibilitychange', refreshIfVisible);
  return () => {
    clearInterval(timer);
    page.removeEventListener('visibilitychange', refreshIfVisible);
  };
}

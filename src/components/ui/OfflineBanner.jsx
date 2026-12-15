import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";

export default function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="offline-banner" role="status">
      You are offline. Apps that need the internet (Shop, Movies, Products) will not load until you reconnect.
    </div>
  );
}

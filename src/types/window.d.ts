// Augment the Window interface to add our custom global functions
interface Window {
  _refreshAuthState?: () => Promise<boolean>;
  validateToken?: () => any;
}

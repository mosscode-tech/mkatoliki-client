export function isSessionExpired(session) {
  if (!session?.token) return false;
  try {
    const base64Url = session.token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(window.atob(base64));
    return Boolean(payload.exp && Date.now() >= payload.exp * 1000);
  } catch {
    return true;
  }
}

export function triggerLogout({ logout, setSession }) {
  if (typeof logout === "function") {
    logout();
  } else {
    setSession(null);
    window.history.pushState(null, "", "/");
  }
}
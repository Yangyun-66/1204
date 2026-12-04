const SESSION_KEY = "campus-food-demo-admin";

export const mockAuthService = {
  async signInWithGoogle() {
    const user = { uid: "demo-manager", displayName: "示範管理者", provider: "google.com" };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },
  async signOut() {
    sessionStorage.removeItem(SESSION_KEY);
  },
  currentUser() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  },
  isManager() {
    return this.currentUser()?.uid === "demo-manager";
  }
};

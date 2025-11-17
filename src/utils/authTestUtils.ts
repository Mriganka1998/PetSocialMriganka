export async function testCreateAdmin() {
  const email = prompt("Enter admin email:", "test@admin.com");
  const password = prompt("Enter password (min 8 chars):", "Test12345");

  if (!email || !password) {
    console.warn("Email or password missing");
    return;
  }

  try {
    console.log("[Test] Creating admin with email:", email);
    const response = await fetch("/api/auth/add-admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("[Test] Failed:", result.message);
      return;
    }

    console.log("[Test] Success! Admin created:");
    console.log("Email:", result.data.email);
    console.log("ID:", result.data.id);
    console.log("\nYou can now login with these credentials.");
  } catch (err) {
    console.error("[Test] Error:", err);
  }
}
export async function testLogin(email: string, password: string) {
  try {
    console.log("[Test] Testing login with email:", email);
    console.log(
      "[Test] For full login testing, use the actual login form at /auth/login"
    );
  } catch (err) {
    console.error("[Test] Error:", err);
  }
}
export async function testCheckAdminExists(email: string) {
  try {
    console.log("[Test] Checking if admin exists:", email);
    console.log(
      "[Test] Use Supabase dashboard to manually verify admin exists"
    );
  } catch (err) {
    console.error("[Test] Error:", err);
  }
}

export const testCommands = {
  createAdmin: testCreateAdmin,
  checkStorage: () => {
    const admin = localStorage.getItem("adminUser");
    console.log(
      "Current admin in localStorage:",
      admin ? JSON.parse(admin) : "None"
    );
  },
  logout: () => {
    localStorage.removeItem("adminUser");
    console.log("Logged out - adminUser removed from localStorage");
  },
  showHelp: () => {
    console.log(`
Available test commands:
- testCreateAdmin()        : Create new admin account
- testCommands.checkStorage() : Check current user in localStorage
- testCommands.logout()     : Clear user from localStorage
- testCommands.showHelp()   : Show this help message

Steps to test login:
1. testCreateAdmin()
2. Enter email and password when prompted
3. Go to http://localhost:3000/auth/login
4. Enter same credentials
5. Check console (F12) for [Login] logs
    `);
  },
};

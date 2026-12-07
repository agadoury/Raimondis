import { isAdmin } from "@/lib/auth";
import { AdminLogin } from "../AdminView";
import Show from "./Show";

// The awards-night presentation. Admin only, like the results.
export default async function ShowPage() {
  if (!(await isAdmin())) return <AdminLogin />;
  return <Show />;
}

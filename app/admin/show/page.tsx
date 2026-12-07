import { isAdmin } from "@/lib/auth";
import { DEFAULT_CATEGORIES } from "@/lib/show";
import { getShowCategories } from "@/lib/store";
import { AdminLogin } from "../AdminView";
import Show from "./Show";

// The awards-night presentation. Admin only, like the results.
export default async function ShowPage() {
  if (!(await isAdmin())) return <AdminLogin />;
  const categories = (await getShowCategories()) ?? DEFAULT_CATEGORIES;
  return <Show categories={categories} />;
}

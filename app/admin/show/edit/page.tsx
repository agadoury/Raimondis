import { isAdmin } from "@/lib/auth";
import { DEFAULT_CATEGORIES } from "@/lib/show";
import { getShowCategories, listAllNominations } from "@/lib/store";
import { AdminLogin } from "../../AdminView";
import Editor from "./Editor";

// Admin only: edit the show's categories, nominees and winners.
export default async function EditShowPage() {
  if (!(await isAdmin())) return <AdminLogin />;
  const [saved, nominations] = await Promise.all([getShowCategories(), listAllNominations()]);
  // Only what the editor needs for inspiration: who was nominated for what, and why.
  const ideas = nominations.map((n) => ({ nomineeId: n.nomineeId, awardName: n.awardName, reason: n.reason }));
  return <Editor initial={saved ?? DEFAULT_CATEGORIES} usingDefaults={!saved} ideas={ideas} />;
}

// in2min2.com/ne: only the help library is in Nepali so far (15 Dec 2026), so
// this goes there. When the home page is translated (Stage 2 of
// docs/PLAN-website-languages.md) it becomes the Nepali home page.

import { redirect } from "next/navigation";

export default function NepaliHome() {
  redirect("/ne/help");
}

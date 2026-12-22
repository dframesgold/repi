import type { Metadata } from "next";
import Access from "./access";

export const metadata: Metadata = {
  title: "Panel de negocio",
  robots: { index: false, follow: false },
};
export default function PanelPage() {
  return <Access />;
}

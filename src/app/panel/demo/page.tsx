import type { Metadata } from "next";
import Dashboard from "../dashboard";

export const metadata: Metadata = {
  title: "Panel de prueba",
  robots: { index: false, follow: false },
};
export default function PanelPage() {
  return <Dashboard />;
}

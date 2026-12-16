import "./globals.css";

export const metadata = {
  title: "LUCIUS AI — Personal AI System",
  description: "Your personal AI assistant across web, Android and Windows.",
  manifest: "/manifest.json",
  themeColor: "#080d14"
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}

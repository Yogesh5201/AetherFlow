import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider.jsx";

export const metadata = {
  title: "AetherFlow — AI Workflow Automation Platform",
  description: "Describe it. Automate it. Get your time back. Intelligent automation workspace for modern teams.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen font-sans bg-background text-foreground">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

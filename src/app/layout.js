import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PointerTrail from "@/components/PointerTrail";

export const metadata = {
  title: "TicketBari — Online Ticket Booking Platform",
  description: "Book bus, train, launch & flight tickets easily",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var t = localStorage.getItem("theme");
                if (t === "light") document.documentElement.classList.remove("dark");
                else document.documentElement.classList.add("dark");
              } catch (e) {
                document.documentElement.classList.add("dark");
              }
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased bg-[#060312] text-slate-100">
        <AuthProvider>
          <PointerTrail />
          <Navbar />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 relative z-10">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
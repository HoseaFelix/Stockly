import "./globals.css";
import "leaflet/dist/leaflet.css";
import "./marketplace.css";
import { AuthProvider } from "../components/AuthProvider";
import { CartProvider } from "../components/CartProvider";

export const metadata = {
  title: "Stockly — Groceries from your market and local stores",
  description: "Shop fresh local market goods, everyday groceries, and products from Osogbo stores on Stockly.",
  icons: { icon: "/stockly-icon.png", apple: "/stockly-icon.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><AuthProvider><CartProvider>{children}</CartProvider></AuthProvider></body>
    </html>
  );
}

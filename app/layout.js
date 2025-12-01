import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "Final Project 6701060",
  description: "Web Application Development mini project",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

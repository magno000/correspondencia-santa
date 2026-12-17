import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "La Correspondencia de Santa | 12 Días Gemini",
    description:
        "Escribe tu carta aquí y mírala llegar en tiempo real al buzón navideño de Santa. Responde en el idioma en que le escribas.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es" className="dark">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body className="min-h-screen bg-[#0c101d] font-sans text-slate-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
                {children}
            </body>
        </html>
    );
}

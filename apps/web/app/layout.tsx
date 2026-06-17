import type { Metadata } from "next"
import { Outfit, Noto_Sans, JetBrains_Mono } from "next/font/google"
import "./globals.css"

const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans" })
const notoSans = Noto_Sans({ 
  subsets: ["latin"], 
  weight: ["300", "400", "500", "700"], 
  variable: "--font-indic" 
})
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

export const metadata: Metadata = {
  title: "OffPay — UPI payments without internet (*99#)",
  description: "Send money, check bank balances, scan QR codes completely offline using the secure NPCI *99# USSD channel. No mobile data or Wi-Fi required.",
  keywords: ["UPI offline", "USSD UPI", "*99# payments", "OffPay", "offline payments India", "no internet UPI"],
  openGraph: {
    title: "OffPay — UPI payments without internet (*99#)",
    description: "Send money, check bank balances, scan QR codes completely offline using the secure NPCI *99# USSD channel.",
    type: "website",
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${outfit.variable} ${notoSans.variable} ${jetbrains.variable} font-sans antialiased bg-black text-white`}>
        {children}
      </body>
    </html>
  )
}

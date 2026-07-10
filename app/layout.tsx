import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata={title:"UniAdmit Studio｜本科申请工作台",description:"大学官网检索、专业方向判断、文书诊断与申请初稿生成。",icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body>{children}</body></html>}

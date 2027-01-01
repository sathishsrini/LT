import { GeistSans } from 'geist/font/sans';
import './globals.css';

export const metadata = {
  title: 'Learning Tracker',
  description: 'A personal record of everything you research, learn and practice.',
};

const themeScript = `try{var t=localStorage.getItem('lt-theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" className={GeistSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}

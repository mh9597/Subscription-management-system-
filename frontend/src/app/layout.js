import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { AppPreferencesProvider } from '@/context/AppPreferencesContext';

export const metadata = {
  title: 'Luminous Obsidian',
  description: 'Subscription Command Center',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-on-surface antialiased min-h-screen">
        <AppPreferencesProvider>
          <AuthProvider>{children}</AuthProvider>
        </AppPreferencesProvider>
      </body>
    </html>
  );
}

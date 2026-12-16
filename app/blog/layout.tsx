import type { ReactNode } from 'react';


export const metadata = {
    title: {
        default: 'MockQube Blog',
        template: '%s | MockQube Blog',
    },
};


export default function BlogLayout({ children }: { children: ReactNode }) {
    return (
        <div className="prose mx-auto px-4 py-8">
            {children}
        </div>
    );
}
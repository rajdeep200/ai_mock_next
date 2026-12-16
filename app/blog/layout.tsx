import type { ReactNode } from "react";

export const metadata = {
    title: {
        default: "MockQube Blog",
        template: "%s | MockQube Blog",
    },
};

// Each blog page brings its own frame (SiteShell), so nothing is wrapped here.
export default function BlogLayout({ children }: { children: ReactNode }) {
    return <>{children}</>;
}

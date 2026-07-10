import type {ReactNode} from "react";

import {DocsLayout} from "@/components/docs/layout/docs-layout";

interface DocsLayoutProps {
    children: ReactNode;
}

export default function layout({
    children,
}: DocsLayoutProps) {
    return <DocsLayout>{children}</DocsLayout>;
}
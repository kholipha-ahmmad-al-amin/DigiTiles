import React from "react";
import { WorkspaceFrame } from "@/components/layout/WorkspaceFrame";
import { WorkspaceGuard } from "@/components/ui/WorkspaceGuard";

export default function ProfessionalWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WorkspaceGuard requiredRole="PROFESSIONAL">
      <WorkspaceFrame role="PROFESSIONAL">{children}</WorkspaceFrame>
    </WorkspaceGuard>
  );
}

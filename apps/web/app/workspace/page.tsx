'use client';

import { WorkspaceHome } from '../components/workspace/WorkspaceHome';
import { WorkspaceLayoutClient } from '../components/workspace/WorkspaceLayoutClient';

export default function WorkspacePage() {
  return (
    <WorkspaceLayoutClient title="Workspace" subtitle="Overview, quick start, and your AI operating system">
      <WorkspaceHome />
    </WorkspaceLayoutClient>
  );
}

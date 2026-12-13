'use client';

import { WorkspaceLayoutClient } from '../../components/workspace/WorkspaceLayoutClient';
import { ProductChatbox } from '../../components/workspace/ProductChatbox';
import styles from './chat.module.css';

export default function WorkspaceChatPage() {
  return (
    <WorkspaceLayoutClient title="Chatbox" showSearch={false}>
      <div className={styles.page}>
        <ProductChatbox />
      </div>
    </WorkspaceLayoutClient>
  );
}

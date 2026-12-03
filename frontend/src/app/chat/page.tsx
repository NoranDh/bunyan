import { ChatScreen } from "@/components/chat/chat-screen";
import { ChatTitle } from "@/components/chat/chat-title";
import { ProjectShell } from "@/components/shell/project-shell";
import { user } from "@/lib/data";

export const metadata = {
  title: "Chat · Bunyan",
};

export default function ChatPage() {
  return (
    <ProjectShell
      current="chat"
      projectName="New project"
      searchPlaceholder="Search tasks, materials, dates…"
    >
      <ChatTitle />
      <ChatScreen firstName={user.firstName} />
    </ProjectShell>
  );
}

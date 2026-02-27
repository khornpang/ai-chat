"use client";

import { usePathname, useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ConversationItem } from "./conversation-item";
import type { Conversation } from "@/types";

interface SidebarProps {
  conversations: Conversation[];
  onNewChat: () => Promise<void>;
  onRename: (id: string, title: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function Sidebar({
  conversations,
  onNewChat,
  onRename,
  onDelete,
}: SidebarProps) {
  const pathname = usePathname();
  const activeId = pathname.split("/chat/")[1];

  return (
    <div className="flex flex-col h-full">
      <div className="p-4">
        <Button onClick={onNewChat} className="w-full justify-start gap-2 shadow-sm">
          <Plus className="h-4 w-4" />
          New Chat
        </Button>
      </div>

      <Separator />

      <ScrollArea className="flex-1 px-2">
        <div className="space-y-1 py-2">
          {conversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              isActive={activeId === conversation.id}
              onRename={onRename}
              onDelete={onDelete}
            />
          ))}
        </div>
      </ScrollArea>

      <Separator />

      <div className="px-4 py-3 flex items-center justify-center">
        <span className="text-[11px] font-medium tracking-widest uppercase text-muted-foreground/60">MPWT AI Chat</span>
      </div>
    </div>
  );
}

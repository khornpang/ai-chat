"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { Sidebar } from "@/components/sidebar/sidebar";
import { ModelSelector } from "@/components/shared/model-selector";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useConversations } from "@/hooks/use-conversations";
import { DEFAULT_MODEL } from "@/lib/constants";
import { ChatContext } from "./chat-context";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const {
    conversations,
    createConversation,
    updateConversation,
    deleteConversation,
    refresh,
  } = useConversations();

  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    id: string;
  }>({ open: false, id: "" });

  const handleNewChat = async () => {
    const conversation = await createConversation(selectedModel);
    router.push(`/chat/${conversation.id}`);
    setSidebarOpen(false);
  };

  const handleRename = async (id: string, title: string) => {
    await updateConversation(id, { title });
  };

  const handleDelete = async (id: string) => {
    setDeleteDialog({ open: true, id });
  };

  const confirmDelete = async () => {
    await deleteConversation(deleteDialog.id);
    router.push("/chat");
  };

  const sidebarContent = (
    <Sidebar
      conversations={conversations}
      onNewChat={handleNewChat}
      onRename={handleRename}
      onDelete={handleDelete}
    />
  );

  const headerAndMain = (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/80 backdrop-blur-md px-4 py-2.5 shadow-sm">
        {/* Left: Mobile menu + Branding */}
        <div className="flex items-center gap-2">
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              {sidebarContent}
            </SheetContent>
          </Sheet>
          <div className="hidden md:flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">MPWT AI</span>
          </div>
        </div>

        {/* Center: Model selector */}
        <ModelSelector value={selectedModel} onChange={setSelectedModel} />

        {/* Right: Theme toggle */}
        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col min-h-0">
        <ChatContext.Provider
          value={{
            selectedModel,
            onRefreshConversations: refresh,
          }}
        >
          {children}
        </ChatContext.Provider>
      </main>
    </>
  );

  return (
    <>
      {/* Desktop: resizable panels */}
      <div className="hidden md:flex h-dvh">
        <ResizablePanelGroup orientation="horizontal" >
          <ResizablePanel
            defaultSize={280}
            minSize={200}
            maxSize={500}
            className="flex flex-col bg-sidebar"
          >
            {sidebarContent}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel className="flex flex-col min-w-0">
            {headerAndMain}
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile: standard layout */}
      <div className="flex flex-col h-dvh md:hidden">{headerAndMain}</div>

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog((prev) => ({ ...prev, open }))}
        title="Delete Conversation"
        description="Are you sure you want to delete this conversation? This action cannot be undone."
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </>
  );
}

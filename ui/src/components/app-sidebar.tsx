import { useMemo, useState } from "react"
import { useQuery, useMutation } from "convex/react"
import { api } from "../../../convex/_generated/api"
import { Id } from "../../../convex/_generated/dataModel"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
} from "@/components/sidebar"
import { SettingsDialog } from "@/components/settings-dialog"
import { SettingsDrawer } from "@/components/settings-drawer"
import { useIsMobile } from "@/hooks/use-mobile"

export interface Message {
  role: "user" | "assistant"
  content: string
  reasoning?: string
  imageUrl?: string
  isStreaming?: boolean
}

export interface Conversation {
  _id: Id<"conversations">
  userId: string
  title: string
  messages: Message[]
  createdAt: string
  updatedAt: string
}

interface ConversationGroup {
  period: string
  conversations: Conversation[]
}

interface AppSidebarProps {
  selectedConversationId: string | null
  onSelectConversation: (id: string | null) => void
  onNewConversation: () => void
  refreshTrigger?: number
  userId: string
  username: string
  email: string
  onLogout: () => void
}

function groupConversationsByPeriod(conversations: Conversation[]): ConversationGroup[] {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
  const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
  const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

  const groups: Record<string, Conversation[]> = {
    "Today": [],
    "Yesterday": [],
    "Last 7 days": [],
    "Last month": [],
    "Older": [],
  }

  const sorted = [...conversations].sort((a, b) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  )

  for (const conv of sorted) {
    const date = new Date(conv.updatedAt)
    if (date >= today) {
      groups["Today"].push(conv)
    } else if (date >= yesterday) {
      groups["Yesterday"].push(conv)
    } else if (date >= lastWeek) {
      groups["Last 7 days"].push(conv)
    } else if (date >= lastMonth) {
      groups["Last month"].push(conv)
    } else {
      groups["Older"].push(conv)
    }
  }

  return Object.entries(groups)
    .filter(([_, convs]) => convs.length > 0)
    .map(([period, convs]) => ({ period, conversations: convs }))
}

export function useConversations(userId: string) {
  const conversations = useQuery(api.conversations.list, { userId }) ?? []
  const createMutation = useMutation(api.conversations.create)
  const updateMutation = useMutation(api.conversations.update)
  const removeMutation = useMutation(api.conversations.remove)

  const createConversation = async (title: string, messages: Message[]) => {
    const cleanMessages = messages.map(({ isStreaming, ...rest }) => rest)
    const id = await createMutation({ userId, title, messages: cleanMessages })
    return id
  }

  const updateConversation = async (id: string, updates: { title?: string; messages?: Message[] }) => {
    const cleanMessages = updates.messages?.map(({ isStreaming, ...rest }) => rest)
    await updateMutation({ 
      id: id as Id<"conversations">, 
      title: updates.title,
      messages: cleanMessages 
    })
  }

  const deleteAllConversations = async () => {
    for (const conversation of conversations) {
      await removeMutation({ id: conversation._id })
    }
  }

  return {
    conversations: conversations as Conversation[],
    createConversation,
    updateConversation,
    deleteAllConversations,
  }
}

export function AppSidebar({ 
  selectedConversationId, 
  onSelectConversation, 
  onNewConversation,
  userId,
  username,
  email,
  onLogout,
}: AppSidebarProps) {
  const { conversations, deleteAllConversations } = useConversations(userId)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const isMobile = useIsMobile()

  const handleDeleteAllChats = async () => {
    if (window.confirm("Czy na pewno chcesz usunąć wszystkie czaty? Tej operacji nie można cofnąć.")) {
      await deleteAllConversations()
      onNewConversation()
    }
  }

  const groupedConversations = useMemo(() => 
    groupConversationsByPeriod(conversations), 
    [conversations]
  )

  return (
    <Sidebar>
      <SidebarHeader className="flex flex-row items-center justify-between gap-2 px-2 py-4">
        <div className="flex flex-row items-center gap-2 px-2">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-primary">
            <path d="M13.4977 21.9C12.8377 21.9 12.2107 21.7746 11.6167 21.5238C11.0227 21.273 10.4947 20.9232 10.0327 20.4744C9.53107 20.646 9.00967 20.7318 8.46847 20.7318C7.58407 20.7318 6.76567 20.514 6.01327 20.0784C5.26087 19.6428 4.65367 19.0488 4.19167 18.2964C3.74287 17.544 3.51847 16.7058 3.51847 15.7818C3.51847 15.399 3.57127 14.9832 3.67687 14.5344C3.14887 14.046 2.73967 13.485 2.44927 12.8514C2.15887 12.2046 2.01367 11.5314 2.01367 10.8318C2.01367 10.119 2.16547 9.43258 2.46907 8.77258C2.77267 8.11258 3.19507 7.54498 3.73627 7.06978C4.29067 6.58138 4.93087 6.24478 5.65687 6.05998C5.80207 5.30758 6.10567 4.63438 6.56767 4.04038C7.04287 3.43318 7.62367 2.95798 8.31007 2.61478C8.99647 2.27158 9.72907 2.09998 10.5079 2.09998C11.1679 2.09998 11.7949 2.22538 12.3889 2.47618C12.9829 2.72698 13.5109 3.07678 13.9729 3.52558C14.4745 3.35398 14.9959 3.26818 15.5371 3.26818C16.4215 3.26818 17.2399 3.48598 17.9923 3.92158C18.7447 4.35718 19.3453 4.95118 19.7941 5.70358C20.2561 6.45598 20.4871 7.29418 20.4871 8.21817C20.4871 8.60098 20.4343 9.01678 20.3287 9.46558C20.8567 9.95398 21.2659 10.5216 21.5563 11.1684C21.8467 11.802 21.9919 12.4686 21.9919 13.1682C21.9919 13.881 21.8401 14.5674 21.5365 15.2274C21.2329 15.8874 20.8039 16.4616 20.2495 16.95C19.7083 17.4252 19.0747 17.7552 18.3487 17.94C18.2035 18.6924 17.8933 19.3656 17.4181 19.9596C16.9561 20.5668 16.3819 21.042 15.6955 21.3852C15.0091 21.7284 14.2765 21.9 13.4977 21.9ZM8.60707 19.425C9.26707 19.425 9.84127 19.2864 10.3297 19.0092L14.0521 16.8708C14.1841 16.7784 14.2501 16.653 14.2501 16.4946V14.7918L9.45847 17.544C9.16807 17.7156 8.87767 17.7156 8.58727 17.544L4.84507 15.3858C4.84507 15.4254 4.83847 15.4716 4.82527 15.5244C4.82527 15.5772 4.82527 15.6564 4.82527 15.762C4.82527 16.4352 4.98367 17.0556 5.30047 17.6232C5.63047 18.1776 6.08587 18.6132 6.66667 18.93C7.24747 19.26 7.89427 19.425 8.60707 19.425ZM8.80507 16.1976C8.88427 16.2372 8.95687 16.257 9.02287 16.257C9.08887 16.257 9.15487 16.2372 9.22087 16.1976L10.7059 15.3462L5.93407 12.5742C5.64367 12.4026 5.49847 12.1452 5.49847 11.802V7.50538C4.83847 7.79577 4.31047 8.24458 3.91447 8.85178C3.51847 9.44578 3.32047 10.1058 3.32047 10.8318C3.32047 11.4786 3.48547 12.099 3.81547 12.693C4.14547 13.287 4.57447 13.7358 5.10247 14.0394L8.80507 16.1976ZM13.4977 20.5932C14.1973 20.5932 14.8309 20.4348 15.3985 20.118C15.9661 19.8012 16.4149 19.3656 16.7449 18.8112C17.0749 18.2568 17.2399 17.6364 17.2399 16.95V12.6732C17.2399 12.5148 17.1739 12.396 17.0419 12.3168L15.5371 11.4456V16.9698C15.5371 17.313 15.3919 17.5704 15.1015 17.742L11.3593 19.9002C12.0061 20.3622 12.7189 20.5932 13.4977 20.5932ZM14.2501 13.3464V10.6536L12.0127 9.38637L9.75547 10.6536V13.3464L12.0127 14.6136L14.2501 13.3464ZM8.46847 7.03018C8.46847 6.68698 8.61367 6.42958 8.90407 6.25798L12.6463 4.09978C11.9995 3.63778 11.2867 3.40678 10.5079 3.40678C9.80827 3.40678 9.17467 3.56518 8.60707 3.88198C8.03947 4.19878 7.59067 4.63438 7.26067 5.18878C6.94387 5.74318 6.78547 6.36358 6.78547 7.04998V11.307C6.78547 11.4654 6.85147 11.5908 6.98347 11.6832L8.46847 12.5544V7.03018ZM18.5269 16.4946C19.1869 16.2042 19.7083 15.7554 20.0911 15.1482C20.4871 14.541 20.6851 13.881 20.6851 13.1682C20.6851 12.5214 20.5201 11.901 20.1901 11.307C19.8601 10.713 19.4311 10.2642 18.9031 9.96058L15.2005 7.82218C15.1213 7.76937 15.0487 7.74958 14.9827 7.76277C14.9167 7.76277 14.8507 7.78258 14.7847 7.82218L13.2997 8.65378L18.0913 11.4456C18.2365 11.5248 18.3421 11.6304 18.4081 11.7624C18.4873 11.8812 18.5269 12.0264 18.5269 12.198V16.4946ZM14.5471 6.43618C14.8375 6.25138 15.1279 6.25138 15.4183 6.43618L19.1803 8.63398C19.1803 8.54158 19.1803 8.42277 19.1803 8.27758C19.1803 7.64397 19.0219 7.04338 18.7051 6.47578C18.4015 5.89498 17.9593 5.43298 17.3785 5.08978C16.8109 4.74658 16.1509 4.57498 15.3985 4.57498C14.7385 4.57498 14.1643 4.71358 13.6759 4.99078L9.95347 7.12918C9.82147 7.22158 9.75547 7.34698 9.75547 7.50538V9.20818L14.5471 6.43618Z" fill="currentColor" />
          </svg>
          <div className="text-md font-medium tracking-tight opacity-50">
            webui
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="pt-4">
        <SidebarMenu>
          <SidebarMenuButton 
            onClick={onNewConversation}
            size="sm"
            className="w-full rounded-xl px-4 mb-2"
            data-testid="button-new-chat-main"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-5">
              <path
                d="M15.6729 3.91287C16.8918 2.69392 18.8682 2.69392 20.0871 3.91287C21.3061 5.13182 21.3061 7.10813 20.0871 8.32708L14.1499 14.2643C13.3849 15.0293 12.3925 15.5255 11.3215 15.6785L9.14142 15.9899C8.82983 16.0344 8.51546 15.9297 8.29289 15.7071C8.07033 15.4845 7.96554 15.1701 8.01005 14.8586L8.32149 12.6785C8.47449 11.6075 8.97072 10.615 9.7357 9.85006L15.6729 3.91287ZM18.6729 5.32708C18.235 4.88918 17.525 4.88918 17.0871 5.32708L11.1499 11.2643C10.6909 11.7233 10.3932 12.3187 10.3014 12.9613L10.1785 13.8215L11.0386 13.6986C11.6812 13.6068 12.2767 13.3091 12.7357 12.8501L18.6729 6.91287C19.1108 6.47497 19.1108 5.76499 18.6729 5.32708ZM11 3.99929C11.0004 4.55157 10.5531 4.99963 10.0008 5.00007C9.00227 5.00084 8.29769 5.00827 7.74651 5.06064C7.20685 5.11191 6.88488 5.20117 6.63803 5.32695C6.07354 5.61457 5.6146 6.07351 5.32698 6.63799C5.19279 6.90135 5.10062 7.24904 5.05118 7.8542C5.00078 8.47105 5 9.26336 5 10.4V13.6C5 14.7366 5.00078 15.5289 5.05118 16.1457C5.10062 16.7509 5.19279 17.0986 5.32698 17.3619C5.6146 17.9264 6.07354 18.3854 6.63803 18.673C6.90138 18.8072 7.24907 18.8993 7.85424 18.9488C8.47108 18.9992 9.26339 19 10.4 19H13.6C14.7366 19 15.5289 18.9992 16.1458 18.9488C16.7509 18.8993 17.0986 18.8072 17.362 18.673C17.9265 18.3854 18.3854 17.9264 18.673 17.3619C18.7988 17.1151 18.8881 16.7931 18.9393 16.2535C18.9917 15.7023 18.9991 14.9977 18.9999 13.9992C19.0003 13.4469 19.4484 12.9995 20.0007 13C20.553 13.0004 21.0003 13.4485 20.9999 14.0007C20.9991 14.9789 20.9932 15.7808 20.9304 16.4426C20.8664 17.116 20.7385 17.7136 20.455 18.2699C19.9757 19.2107 19.2108 19.9756 18.27 20.455C17.6777 20.7568 17.0375 20.8826 16.3086 20.9421C15.6008 21 14.7266 21 13.6428 21H10.3572C9.27339 21 8.39925 21 7.69138 20.9421C6.96253 20.8826 6.32234 20.7568 5.73005 20.455C4.78924 19.9756 4.02433 19.2107 3.54497 18.2699C3.24318 17.6776 3.11737 17.0374 3.05782 16.3086C2.99998 15.6007 2.99999 14.7266 3 13.6428V10.3572C2.99999 9.27337 2.99998 8.39922 3.05782 7.69134C3.11737 6.96249 3.24318 6.3223 3.54497 5.73001C4.02433 4.7892 4.78924 4.0243 5.73005 3.54493C6.28633 3.26149 6.88399 3.13358 7.55735 3.06961C8.21919 3.00675 9.02103 2.99995 9.99922 3.00007C10.5515 3.00013 10.9996 3.44701 11 3.99929Z"
                fill="currentColor"
              />
            </svg>
            <span>New chat</span>
          </SidebarMenuButton>
        </SidebarMenu>
        {conversations.length === 0 ? (
          <div className="px-4 py-2 text-sm text-muted-foreground">
            No conversations yet
          </div>
        ) : (
          groupedConversations.map((group) => (
            <SidebarGroup key={group.period}>
              <SidebarGroupLabel>{group.period}</SidebarGroupLabel>
              <SidebarMenu>
                {group.conversations.map((conversation) => (
                  <SidebarMenuButton 
                    key={conversation._id}
                    onClick={() => onSelectConversation(conversation._id)}
                    size="sm"
                    className={`w-full rounded-xl px-4 ${selectedConversationId === conversation._id ? "bg-sidebar-accent" : ""}`}
                    data-testid={`sidebar-conversation-${conversation._id}`}
                  >
                    <span className="truncate">{conversation.title}</span>
                  </SidebarMenuButton>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))
        )}
      </SidebarContent>
      <SidebarFooter className="p-3">
        <button
          onClick={() => setSettingsOpen(true)}
          className="flex items-center gap-3 w-full px-2 py-2 rounded-xl hover-elevate active-elevate-2 transition-colors"
          data-testid="button-user-settings"
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-medium shrink-0">
            {(username || "U").charAt(0).toUpperCase()}
          </div>
          <span className="text-sm font-medium truncate">{username || "User"}</span>
        </button>
      </SidebarFooter>
      {isMobile ? (
        <SettingsDrawer open={settingsOpen} onOpenChange={setSettingsOpen} username={username} email={email} onLogout={onLogout} onDeleteAllChats={handleDeleteAllChats} />
      ) : (
        <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} username={username} email={email} onLogout={onLogout} onDeleteAllChats={handleDeleteAllChats} />
      )}
    </Sidebar>
  )
}

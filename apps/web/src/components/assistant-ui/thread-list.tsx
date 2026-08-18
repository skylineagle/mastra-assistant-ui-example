import { PlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MemoryThread } from "@/lib/mastra";

const threadDateFormatter = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	hour: "numeric",
	minute: "2-digit",
});

function getThreadDisplayTitle(thread: MemoryThread) {
	const title = thread.title?.trim();
	if (title && title.toLowerCase() !== "new thread") {
		return title;
	}

	const threadDate = new Date(thread.updatedAt ?? thread.createdAt);
	if (Number.isNaN(threadDate.getTime())) {
		return "Untitled chat";
	}

	return threadDateFormatter.format(threadDate);
}

type ThreadListProps = {
	threads: MemoryThread[];
	threadId: string;
	isLoading: boolean;
	onNewThread: () => void;
	onSelectThread: (threadId: string) => void;
	onDeleteThread: (threadId: string) => void;
};

export function ThreadList({
	threads,
	threadId,
	isLoading,
	onNewThread,
	onSelectThread,
	onDeleteThread,
}: ThreadListProps) {
	return (
		<aside className="flex h-full w-72 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground">
			<div className="flex items-center justify-between gap-2 border-b px-3 py-3">
				<div className="min-w-0">
					<p className="truncate text-sm font-medium">Chats</p>
					<p className="truncate text-xs text-muted-foreground">
						Agent workspace
					</p>
				</div>
				<Button size="sm" onClick={onNewThread}>
					<PlusIcon />
					New
				</Button>
			</div>

			<div className="flex-1 overflow-y-auto p-2">
				{isLoading ? (
					<div className="space-y-2 p-2">
						{Array.from({ length: 6 }, (_, index) => (
							<div
								key={index}
								className="h-10 animate-pulse rounded-lg bg-muted"
							/>
						))}
					</div>
				) : threads.length === 0 ? (
					<p className="px-3 py-6 text-sm text-muted-foreground">
						No chats yet. Send a message to start one.
					</p>
				) : (
					<ul className="flex flex-col gap-1">
						{threads.map((thread) => {
							const isActive = thread.id === threadId;
							return (
								<li key={thread.id}>
									<div
										className={cn(
											"group flex items-center gap-1 rounded-lg transition-colors",
											isActive ? "bg-muted" : "hover:bg-muted/70",
										)}
									>
										<button
											type="button"
											onClick={() => onSelectThread(thread.id)}
											className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm"
										>
											{getThreadDisplayTitle(thread)}
										</button>
										<Button
											type="button"
											variant="ghost"
											size="icon-xs"
											className="mr-1 opacity-0 group-hover:opacity-100"
											aria-label="Delete chat"
											onClick={() => onDeleteThread(thread.id)}
										>
											<XIcon />
										</Button>
									</div>
								</li>
							);
						})}
					</ul>
				)}
			</div>
		</aside>
	);
}

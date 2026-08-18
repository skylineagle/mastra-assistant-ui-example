import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AssistantRuntimeProvider, useAuiState } from "@assistant-ui/react";
import {
	AssistantChatTransport,
	useChatRuntime,
} from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";
import { ThreadList } from "@/components/assistant-ui/thread-list";
import { toUIMessages, type ChatUIMessage } from "@/lib/messages";
import {
	deleteMemoryThread,
	listMemoryThreads,
	listThreadMessages,
	MASTRA_CHAT_API,
	MASTRA_RESOURCE_ID,
	type MemoryThread,
} from "@/lib/mastra";

function createThreadId() {
	return crypto.randomUUID();
}

function readThreadIdFromUrl() {
	return new URLSearchParams(window.location.search).get("thread");
}

function writeThreadIdToUrl(threadId: string) {
	const url = new URL(window.location.href);
	url.searchParams.set("thread", threadId);
	window.history.replaceState({}, "", url);
}

function ChatRuntime({
	threadId,
	initialMessages,
	onThreadUpdated,
}: {
	threadId: string;
	initialMessages: ChatUIMessage[];
	onThreadUpdated: () => void;
}) {
	const threadIdRef = useRef(threadId);
	threadIdRef.current = threadId;

	const transport = useMemo(
		() =>
			new AssistantChatTransport({
				api: MASTRA_CHAT_API,
				prepareSendMessagesRequest({ messages }) {
					const lastMessage = messages.at(-1);
					return {
						body: {
							messages: lastMessage ? [lastMessage] : [],
							memory: {
								thread: threadIdRef.current,
								resource: MASTRA_RESOURCE_ID,
							},
						},
					};
				},
			}),
		[],
	);

	const runtime = useChatRuntime({
		messages: initialMessages,
		transport,
	});

	return (
		<AssistantRuntimeProvider runtime={runtime}>
			<ThreadIdleRefresh onIdle={onThreadUpdated} />
			<Thread />
		</AssistantRuntimeProvider>
	);
}

function ThreadIdleRefresh({ onIdle }: { onIdle: () => void }) {
	const isRunning = useAuiState((state) => state.thread.isRunning);
	const wasRunning = useRef(false);

	useEffect(() => {
		if (wasRunning.current && !isRunning) {
			onIdle();
		}
		wasRunning.current = isRunning;
	}, [isRunning, onIdle]);

	return null;
}

export function App() {
	const [threadId, setThreadId] = useState(
		() => readThreadIdFromUrl() ?? createThreadId(),
	);
	const [threads, setThreads] = useState<MemoryThread[]>([]);
	const [isThreadsLoading, setIsThreadsLoading] = useState(true);
	const [initialMessages, setInitialMessages] = useState<ChatUIMessage[]>([]);
	const [isMessagesLoading, setIsMessagesLoading] = useState(() =>
		Boolean(readThreadIdFromUrl()),
	);

	useEffect(() => {
		writeThreadIdToUrl(threadId);
	}, [threadId]);

	const refreshThreads = useCallback(async () => {
		try {
			const nextThreads = await listMemoryThreads();
			setThreads(
				[...nextThreads].sort((left, right) => {
					return (
						new Date(right.updatedAt).getTime() -
						new Date(left.updatedAt).getTime()
					);
				}),
			);
		} catch (error) {
			console.error("Failed to load threads", error);
		} finally {
			setIsThreadsLoading(false);
		}
	}, []);

	const loadThread = useCallback(async (nextThreadId: string) => {
		setThreadId(nextThreadId);
		setIsMessagesLoading(true);
		try {
			const stored = await listThreadMessages(nextThreadId);
			setInitialMessages(toUIMessages(stored));
		} catch (error) {
			console.error("Failed to load thread messages", error);
			setInitialMessages([]);
		} finally {
			setIsMessagesLoading(false);
		}
	}, []);

	useEffect(() => {
		void refreshThreads();
		if (readThreadIdFromUrl()) {
			void loadThread(threadId);
		}
		// Restore the URL thread once on mount.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleNewThread = () => {
		setInitialMessages([]);
		setIsMessagesLoading(false);
		setThreadId(createThreadId());
	};

	const handleSelectThread = (nextThreadId: string) => {
		if (nextThreadId === threadId) {
			return;
		}
		void loadThread(nextThreadId);
	};

	const handleDeleteThread = async (deleteId: string) => {
		try {
			await deleteMemoryThread(deleteId);
			if (deleteId === threadId) {
				handleNewThread();
			}
			await refreshThreads();
		} catch (error) {
			console.error("Failed to delete thread", error);
		}
	};

	return (
		<div className="flex h-svh overflow-hidden bg-background">
			<ThreadList
				threads={threads}
				threadId={threadId}
				isLoading={isThreadsLoading}
				onNewThread={handleNewThread}
				onSelectThread={handleSelectThread}
				onDeleteThread={handleDeleteThread}
			/>
			<div className="min-w-0 flex-1">
				{isMessagesLoading ? (
					<div className="flex h-full items-center justify-center text-sm text-muted-foreground">
						Loading chat...
					</div>
				) : (
					<ChatRuntime
						key={threadId}
						threadId={threadId}
						initialMessages={initialMessages}
						onThreadUpdated={refreshThreads}
					/>
				)}
			</div>
		</div>
	);
}

export default App;

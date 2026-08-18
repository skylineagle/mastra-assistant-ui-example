export const MASTRA_AGENT_ID = "agent";
export const MASTRA_RESOURCE_ID = "local-user";
export const MASTRA_CHAT_API = `/chat/${MASTRA_AGENT_ID}`;

export type MemoryThread = {
	id: string;
	title?: string | null;
	resourceId: string;
	createdAt: string | Date;
	updatedAt: string | Date;
	metadata?: Record<string, unknown>;
};

export type MastraMemoryMessage = {
	id?: string;
	role?: string;
	createdAt?: string | Date;
	content?: unknown;
	parts?: unknown;
};

type ThreadsResponse = {
	threads?: MemoryThread[];
};

type MessagesResponse = {
	messages?: MastraMemoryMessage[];
	uiMessages?: MastraMemoryMessage[];
};

function memoryQuery(extra?: Record<string, string>) {
	const params = new URLSearchParams({
		agentId: MASTRA_AGENT_ID,
		resourceId: MASTRA_RESOURCE_ID,
		...extra,
	});
	return params.toString();
}

export async function listMemoryThreads(): Promise<MemoryThread[]> {
	const response = await fetch(`/api/memory/threads?${memoryQuery()}`);
	if (!response.ok) {
		throw new Error(`Failed to list threads (${response.status})`);
	}

	const data = (await response.json()) as ThreadsResponse | MemoryThread[];
	if (Array.isArray(data)) {
		return data;
	}
	return data.threads ?? [];
}

export async function listThreadMessages(
	threadId: string,
): Promise<MastraMemoryMessage[]> {
	const response = await fetch(
		`/api/memory/threads/${encodeURIComponent(threadId)}/messages?${memoryQuery({ perPage: "100" })}`,
	);

	if (response.status === 404) {
		return [];
	}

	if (!response.ok) {
		throw new Error(`Failed to load messages (${response.status})`);
	}

	const data = (await response.json()) as MessagesResponse | MastraMemoryMessage[];
	if (Array.isArray(data)) {
		return data;
	}
	return data.uiMessages ?? data.messages ?? [];
}

export async function deleteMemoryThread(threadId: string): Promise<void> {
	const response = await fetch(
		`/api/memory/threads/${encodeURIComponent(threadId)}?${memoryQuery()}`,
		{ method: "DELETE" },
	);

	if (!response.ok && response.status !== 404) {
		throw new Error(`Failed to delete thread (${response.status})`);
	}
}

import type { MastraMemoryMessage } from "@/lib/mastra";

type TextPart = { type: "text"; text: string };

export type ChatUIMessage = {
	id: string;
	role: "user" | "assistant" | "system";
	parts: TextPart[];
};

function asRecord(value: unknown): Record<string, unknown> | null {
	if (typeof value === "object" && value !== null && !Array.isArray(value)) {
		return value as Record<string, unknown>;
	}
	return null;
}

function textPart(text: string): TextPart {
	return { type: "text", text };
}

function partsFromUnknown(value: unknown): TextPart[] {
	if (typeof value === "string" && value.trim()) {
		return [textPart(value)];
	}

	if (Array.isArray(value)) {
		const parts: TextPart[] = [];
		for (const item of value) {
			if (typeof item === "string" && item.trim()) {
				parts.push(textPart(item));
				continue;
			}

			const record = asRecord(item);
			if (!record) continue;

			if (record.type === "text" && typeof record.text === "string") {
				parts.push(textPart(record.text));
				continue;
			}

			if (typeof record.text === "string" && record.text.trim()) {
				parts.push(textPart(record.text));
			}
		}
		return parts;
	}

	const record = asRecord(value);
	if (!record) return [];

	if (Array.isArray(record.parts)) {
		return partsFromUnknown(record.parts);
	}

	if (typeof record.content === "string" && record.content.trim()) {
		return [textPart(record.content)];
	}

	if (Array.isArray(record.content)) {
		return partsFromUnknown(record.content);
	}

	return [];
}

export function toUIMessages(messages: MastraMemoryMessage[]): ChatUIMessage[] {
	return messages.flatMap((message, index) => {
		const role = message.role;
		if (role !== "user" && role !== "assistant" && role !== "system") {
			return [];
		}

		const parts = partsFromUnknown(message.parts ?? message.content);
		if (parts.length === 0) {
			return [];
		}

		return [
			{
				id: message.id ?? `message-${index}`,
				role,
				parts,
			} satisfies ChatUIMessage,
		];
	});
}

import { chatRoute } from "@mastra/ai-sdk";
import { Mastra } from "@mastra/core/mastra";
import { MastraCompositeStore } from "@mastra/core/storage";
import { DuckDBStore } from "@mastra/duckdb";
import { LibSQLStore } from "@mastra/libsql";
import {
	MastraPlatformExporter,
	MastraStorageExporter,
	Observability,
	SensitiveDataFilter,
} from "@mastra/observability";
import { agent } from "./agents/agent";
import { startScheduleTool, stopScheduleTool } from "./tools/schedule-tools";

export const mastra = new Mastra({
	bundler: {
		externals: ["@duckdb/node-bindings"],
	},
	agents: { agent },

	server: {
		cors: {
			origin: "*",
			allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
			allowHeaders: ["Content-Type", "Authorization"],
		},
		apiRoutes: [
			chatRoute({
				path: "/chat/:agentId",
				sendReasoning: true,
			}),
		],
	},
	storage: new MastraCompositeStore({
		id: "composite-storage",
		default: new LibSQLStore({
			id: "mastra-storage",
			url: process.env.TURSO_DATABASE_URL || "file:./mastra.db",
			authToken: process.env.TURSO_AUTH_TOKEN || undefined,
		}),
		domains: {
			observability: await new DuckDBStore().getStore("observability"),
		},
	}),
	observability: new Observability({
		configs: {
			default: {
				serviceName: "mastra",
				exporters: [new MastraStorageExporter(), new MastraPlatformExporter()],
				spanOutputProcessors: [new SensitiveDataFilter()],
			},
		},
	}),
});

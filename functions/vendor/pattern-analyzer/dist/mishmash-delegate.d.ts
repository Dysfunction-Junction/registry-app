import { IncomingMessage, ServerResponse } from 'node:http';
export declare function handlePatternDelegate(body: unknown): {
    status: number;
    body: Record<string, unknown>;
};
export declare function startPatternDelegate(port: number): Promise<import("http").Server<typeof IncomingMessage, typeof ServerResponse>>;

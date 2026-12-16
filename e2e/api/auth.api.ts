import { type APIRequestContext, expect } from "@playwright/test";
import type { TestUser } from "../factories/testData";

const API_URL = process.env.VITE_API_URL ?? "http://localhost:4000";

export class AuthApi {
  constructor(private readonly request: APIRequestContext) { }

  async register(user: TestUser): Promise<{ accessToken: string; }> {
    const res = await this.request.post(`${API_URL}/auth/register`, {
      data: {
        ...user
      },
    });
    expect(res.ok(), `Register API failed: ${await res.text()}`).toBeTruthy();
    return res.json();
  }
}
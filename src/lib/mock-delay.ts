import { MOCK_DELAY_MS } from "@/lib/constants";

export function delay(ms = MOCK_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

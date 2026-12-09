import { expect, test } from "@playwright/test";

test("홈 화면이 열리고 Feedme 제목과 주소 입력란이 보인다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Feedme");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Feedme");
  await expect(page.getByLabel("변환할 페이지 주소")).toBeVisible();
});

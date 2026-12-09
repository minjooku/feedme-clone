import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "@/app/page";

test("빈 화면은 제목과 비활성 변환 버튼, 예시 주소 버튼을 보여 준다", () => {
  render(<Home />);

  expect(screen.getByRole("heading", { level: 1, name: "Feedme" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "변환" })).toBeDisabled();
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "예시: 블로그 글" })).toBeInTheDocument();
});

test("주소를 입력하면 변환 버튼이 켜지고 X로 지우면 빈 상태로 돌아간다", () => {
  render(<Home />);
  const input = screen.getByLabelText("변환할 페이지 주소");

  fireEvent.change(input, { target: { value: "https://stephango.com/saw" } });
  expect(screen.getByRole("button", { name: "변환" })).toBeEnabled();

  fireEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(input).toHaveValue("");
  expect(screen.getByRole("button", { name: "변환" })).toBeDisabled();
  expect(screen.getByText("주소를 붙여넣어 시작하세요")).toBeInTheDocument();
});

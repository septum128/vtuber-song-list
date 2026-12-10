import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SongItemList } from "../SongLists/SongItemList";
import type { SongItemType } from "@/resources/types";

const item: SongItemType = {
  id: 1,
  video_id: 1,
  latest_diff_id: 1,
  diff: { title: "曲名", author: "アーティスト", time: "00:01:23" },
  video: {
    id: 1,
    video_id: "abc",
    title: "動画",
    channel_id: 1,
    channel_custom_name: "チャンネル",
    kind: 0,
    published_at: "2026-01-01T00:00:00Z",
  },
};

describe("SongItemList", () => {
  it("shows empty message without pagination on an empty first page", () => {
    render(<SongItemList items={[]} page={1} perPage={30} onPageChange={jest.fn()} />);
    expect(screen.getByText("曲が見つかりませんでした。")).toBeInTheDocument();
    expect(screen.queryByText("前へ")).toBeNull();
  });

  it("keeps the prev button on an empty page past the first", async () => {
    const onPageChange = jest.fn();
    render(<SongItemList items={[]} page={2} perPage={30} onPageChange={onPageChange} />);
    expect(screen.getByText("曲が見つかりませんでした。")).toBeInTheDocument();
    await userEvent.click(screen.getByText("前へ"));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it("renders the edit button with a text label for wide screens and an icon for mobile", () => {
    render(
      <SongItemList items={[item]} page={1} perPage={30} onPageChange={jest.fn()} showEdit />,
    );
    const button = screen.getByRole("button", { name: "修正を提案" });
    expect(button.querySelector(".d-none.d-md-inline")).toHaveTextContent("修正を提案");
    expect(button.querySelector(".d-md-none")).toHaveTextContent("\u{1f4dd}");
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SongTitleCell } from "../SongLists/SongTitleCell";

function renderCell(title: string | null, author: string | null) {
  return render(
    <table>
      <tbody>
        <tr>
          <SongTitleCell title={title} author={author} />
        </tr>
      </tbody>
    </table>,
  );
}

describe("SongTitleCell", () => {
  it("shows the artist in a popover when the title is tapped", async () => {
    renderCell("とても長い曲名", "アーティストA");
    expect(screen.queryByRole("dialog")).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "とても長い曲名" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("とても長い曲名");
    expect(dialog).toHaveTextContent("アーティスト: アーティストA");
  });

  it("closes the popover on a second tap, outside click and Escape", async () => {
    renderCell("曲名", "アーティストA");
    const button = screen.getByRole("button", { name: "曲名" });

    await userEvent.click(button);
    await userEvent.click(button);
    expect(screen.queryByRole("dialog")).toBeNull();

    await userEvent.click(button);
    await userEvent.click(document.body);
    expect(screen.queryByRole("dialog")).toBeNull();

    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows placeholders when title and artist are missing", async () => {
    renderCell(null, null);
    await userEvent.click(screen.getByRole("button", { name: "未設定" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("アーティスト: —");
  });
});

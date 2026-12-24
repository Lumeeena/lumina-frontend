// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import SlashResponseForm from "./SlashResponseForm";
import { setLocale } from "@/lib/i18n";

const props = {
  owner: "owner",
  walletAddress: "owner",
  contractId: "contract",
  slashIndex: 2,
};
afterEach(() => {
  cleanup();
  setLocale("en");
});
function completeDraft(text = "We fixed the reported issue.") {
  fireEvent.change(screen.getByRole("textbox"), { target: { value: text } });
  fireEvent.click(screen.getByRole("checkbox"));
}
describe("SlashResponseForm", () => {
  it("only offers unanswered records to the owner", () => {
    const { rerender } = render(
      <SlashResponseForm {...props} walletAddress="other" />,
    );
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    rerender(<SlashResponseForm {...props} response="Public reply <script>" />);
    expect(screen.getByText("Public reply <script>")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
  it("requires a nonblank reply, acknowledgement and UTF-8 byte limit", () => {
    const respond = vi.fn();
    render(<SlashResponseForm {...props} respond={respond} />);
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "Reply" },
    });
    expect(button).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(button).toBeEnabled();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: " " } });
    expect(button).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "é".repeat(1025) },
    });
    expect(button).toBeDisabled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(respond).not.toHaveBeenCalled();
  });
  it("submits the original history index once, shows progress, then locks the reply", async () => {
    let finish!: (value: { hash: string }) => void;
    const respond = vi.fn(
      () =>
        new Promise<{ hash: string }>((resolve) => {
          finish = resolve;
        }),
    );
    render(<SlashResponseForm {...props} respond={respond} />);
    completeDraft();
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("button"));
    expect(respond).toHaveBeenCalledTimes(1);
    expect(respond).toHaveBeenCalledWith(
      expect.objectContaining({
        owner: "owner",
        contractId: "contract",
        slashIndex: 2,
        response: "We fixed the reported issue.",
      }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Preparing");
    finish({ hash: "confirmed" });
    await waitFor(() =>
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument(),
    );
    expect(
      screen.getByText("We fixed the reported issue."),
    ).toBeInTheDocument();
  });
  it("preserves a rejected draft for an explicit retry", async () => {
    const respond = vi
      .fn()
      .mockRejectedValueOnce(new Error("Signature declined"))
      .mockResolvedValueOnce({ hash: "ok" });
    render(<SlashResponseForm {...props} respond={respond} />);
    completeDraft();
    fireEvent.click(screen.getByRole("button"));
    await screen.findByRole("alert");
    expect(screen.getByRole("textbox")).toHaveValue(
      "We fixed the reported issue.",
    );
    expect(respond).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(respond).toHaveBeenCalledTimes(2));
  });
  it("isolates drafts when the owner wallet changes", () => {
    const { rerender } = render(<SlashResponseForm key="owner" {...props} />);
    completeDraft();
    rerender(
      <SlashResponseForm
        key="new-owner"
        {...props}
        owner="new"
        walletAddress="new"
      />,
    );
    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });
  it.each(["de", "es", "pt"])("renders translated labels in %s", (locale) => {
    setLocale(locale);
    render(<SlashResponseForm {...props} />);
    expect(screen.getByRole("button")).not.toHaveTextContent(
      "Publish response",
    );
    expect(screen.getByRole("textbox")).toHaveAccessibleName();
  });
});

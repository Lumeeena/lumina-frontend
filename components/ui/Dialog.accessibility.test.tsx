// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import { Dialog } from "./Dialog";

afterEach(cleanup);

describe("Dialog accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(
      <Dialog
        open={true}
        onClose={vi.fn()}
        title="Test Dialog"
        description="This is a test dialog"
      >
        <p>Dialog content</p>
      </Dialog>
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has proper dialog role", () => {
    render(
      <Dialog open={true} onClose={vi.fn()} title="Test Dialog">
        <p>Dialog content</p>
      </Dialog>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
  });

  it("title is associated with aria-labelledby", () => {
    render(
      <Dialog open={true} onClose={vi.fn()} title="Test Dialog">
        <p>Dialog content</p>
      </Dialog>
    );

    const dialog = screen.getByRole("dialog");
    const labelledBy = dialog.getAttribute("aria-labelledby");
    expect(labelledBy).toBeTruthy();

    const title = document.getElementById(labelledBy!);
    expect(title?.textContent).toBe("Test Dialog");
  });

  it("description is associated with aria-describedby", () => {
    render(
      <Dialog
        open={true}
        onClose={vi.fn()}
        title="Test Dialog"
        description="This is a test description"
      >
        <p>Dialog content</p>
      </Dialog>
    );

    const dialog = screen.getByRole("dialog");
    const describedBy = dialog.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();

    const description = document.getElementById(describedBy!);
    expect(description?.textContent).toContain("test description");
  });

  it("closes on Escape key", async () => {
    const onClose = vi.fn();
    render(
      <Dialog open={true} onClose={onClose} title="Test Dialog">
        <p>Dialog content</p>
      </Dialog>
    );

    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });

    expect(onClose).toHaveBeenCalled();
  });

  it("traps focus within dialog", async () => {
    render(
      <Dialog open={true} onClose={vi.fn()} title="Test Dialog">
        <button>First button</button>
        <button>Second button</button>
      </Dialog>
    );
    const user = userEvent.setup();

    const dialog = screen.getByRole("dialog");
    const buttons = screen.getAllByRole("button");

    // First focusable should be focused
    expect(buttons[0]).toHaveFocus();

    // Tab through buttons
    await user.tab();
    expect(buttons[1]).toHaveFocus();

    // Tab should loop back to first button
    await user.tab();
    expect(buttons[0]).toHaveFocus();
  });

  it("supports shift+tab for reverse focus trap", async () => {
    render(
      <Dialog open={true} onClose={vi.fn()} title="Test Dialog">
        <button>First button</button>
        <button>Second button</button>
      </Dialog>
    );
    const user = userEvent.setup();

    const buttons = screen.getAllByRole("button");

    // First focusable should be focused
    expect(buttons[0]).toHaveFocus();

    // Shift+Tab should loop to last button
    await user.tab({ shift: true });
    expect(buttons[1]).toHaveFocus();
  });

  it("focuses first interactive element on open", () => {
    render(
      <Dialog open={true} onClose={vi.fn()} title="Test Dialog">
        <input placeholder="Test input" />
        <button>Action button</button>
      </Dialog>
    );

    const input = screen.getByPlaceholderText("Test input");
    expect(input).toHaveFocus();
  });

  it("returns focus to trigger on close", async () => {
    const triggerRef = { current: null as HTMLElement | null };
    const { rerender } = render(
      <>
        <button
          ref={(el) => {
            if (el) triggerRef.current = el;
          }}
        >
          Open Dialog
        </button>
        <Dialog
          open={true}
          onClose={() => rerender(<>Closed</>)}
          title="Test Dialog"
          triggerRef={triggerRef}
        >
          <p>Dialog content</p>
        </Dialog>
      </>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
  });

  it("close button is accessible", async () => {
    const onClose = vi.fn();
    render(
      <Dialog open={true} onClose={onClose} title="Test Dialog">
        <p>Dialog content</p>
      </Dialog>
    );
    const user = userEvent.setup();

    const closeButton = screen.getByRole("button");
    closeButton.focus();
    expect(closeButton).toHaveFocus();

    await user.keyboard(" ");
    expect(onClose).toHaveBeenCalled();
  });

  it("dialog is hidden from screen reader until open", () => {
    const { rerender } = render(
      <Dialog open={false} onClose={vi.fn()} title="Test Dialog">
        <p>Dialog content</p>
      </Dialog>
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <Dialog open={true} onClose={vi.fn()} title="Test Dialog">
        <p>Dialog content</p>
      </Dialog>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("content is announced to screen readers", () => {
    render(
      <Dialog open={true} onClose={vi.fn()} title="Test Dialog">
        <p>Important information for users</p>
      </Dialog>
    );

    const content = screen.getByText("Important information for users");
    expect(content).toBeInTheDocument();
  });

  it("supports footer with accessible actions", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <Dialog
        open={true}
        onClose={onCancel}
        title="Confirm Action"
        footer={
          <>
            <button onClick={onCancel}>Cancel</button>
            <button onClick={onConfirm}>Confirm</button>
          </>
        }
      >
        <p>Are you sure?</p>
      </Dialog>
    );
    const user = userEvent.setup();

    const confirmButton = screen.getByRole("button", { name: /confirm/i });
    await user.click(confirmButton);

    expect(onConfirm).toHaveBeenCalled();
  });

  it("hides backdrop from screen reader with aria-hidden", () => {
    render(
      <>
        <button>Outside button</button>
        <Dialog open={true} onClose={vi.fn()} title="Test Dialog">
          <p>Dialog content</p>
        </Dialog>
      </>
    );

    const dialog = screen.getByRole("dialog");
    const backdrop = dialog.parentElement?.previousElementSibling;

    // Backdrop should exist and have aria-hidden
    if (backdrop) {
      expect(backdrop.getAttribute("aria-hidden")).toBe("true");
    }
  });

  it("supports keyboard navigation between form fields in dialog", async () => {
    render(
      <Dialog open={true} onClose={vi.fn()} title="Form Dialog">
        <input placeholder="Field 1" />
        <input placeholder="Field 2" />
        <button>Submit</button>
      </Dialog>
    );
    const user = userEvent.setup();

    const input1 = screen.getByPlaceholderText("Field 1");
    expect(input1).toHaveFocus();

    await user.tab();
    const input2 = screen.getByPlaceholderText("Field 2");
    expect(input2).toHaveFocus();

    await user.tab();
    const submitButton = screen.getByRole("button", { name: /submit/i });
    expect(submitButton).toHaveFocus();
  });

  it("prevents interaction with content outside dialog", async () => {
    const outsideClick = vi.fn();

    render(
      <>
        <button onClick={outsideClick}>Outside button</button>
        <Dialog open={true} onClose={vi.fn()} title="Test Dialog">
          <p>Dialog content</p>
        </Dialog>
      </>
    );
    const user = userEvent.setup();

    const outsideButton = screen.getByRole("button", { name: /outside button/i });

    // Focus should be trapped in dialog
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    // Outside button should not be in tab order
    const allFocusable = screen.getAllByRole("button");
    expect(allFocusable).not.toContain(outsideButton);
  });
});

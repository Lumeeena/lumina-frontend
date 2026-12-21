// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { Field, TextField, TextareaField, Fieldset } from "./FormField";

afterEach(cleanup);

describe("Field", () => {
  it("renders label and children", () => {
    render(
      <Field id="name" label="Full name">
        <input id="name" />
      </Field>
    );
    expect(screen.getByLabelText("Full name")).toBeTruthy();
  });

  it("renders help text with correct id", () => {
    render(
      <Field id="email" label="Email" helpText="We will never share it.">
        <input id="email" />
      </Field>
    );
    expect(screen.getByText("We will never share it.")).toBeTruthy();
  });

  it("renders error with role alert", () => {
    render(
      <Field id="pass" label="Password" error="Too short">
        <input id="pass" />
      </Field>
    );
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("Too short");
  });

  it("sets aria-invalid on the child input when there is an error", () => {
    render(
      <Field id="user" label="Username" error="Required">
        <input id="user" />
      </Field>
    );
    const input = screen.getByLabelText("Username") as HTMLInputElement;
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("does not set aria-invalid when there is no error", () => {
    render(
      <Field id="user2" label="Username">
        <input id="user2" />
      </Field>
    );
    const input = screen.getByLabelText("Username") as HTMLInputElement;
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });
});

describe("TextField", () => {
  it("renders an input associated with its label", () => {
    render(<TextField id="first" label="First name" />);
    expect(screen.getByLabelText("First name")).toBeTruthy();
  });

  it("renders error message", () => {
    render(<TextField id="last" label="Last name" error="Required" />);
    expect(screen.getByRole("alert").textContent).toBe("Required");
  });

  it("forwards extra props to the input", () => {
    render(<TextField id="age" label="Age" placeholder="e.g. 30" />);
    const input = screen.getByLabelText("Age") as HTMLInputElement;
    expect(input.placeholder).toBe("e.g. 30");
  });

  it("sets aria-describedby to the error element when errored", () => {
    render(<TextField id="city" label="City" error="Invalid" />);
    const input = screen.getByLabelText("City") as HTMLInputElement;
    expect(input.getAttribute("aria-describedby")).toBe("city-error");
  });

  it("sets aria-describedby to include help text id", () => {
    render(
      <TextField id="zip" label="Zip" helpText="5 digits" error="Too short" />
    );
    const input = screen.getByLabelText("Zip") as HTMLInputElement;
    expect(input.getAttribute("aria-describedby")).toBe("zip-help zip-error");
  });
});

describe("TextareaField", () => {
  it("renders a textarea associated with its label", () => {
    render(<TextareaField id="bio" label="Bio" />);
    expect(screen.getByLabelText("Bio")).toBeTruthy();
  });

  it("renders error message", () => {
    render(<TextareaField id="notes" label="Notes" error="Too long" />);
    expect(screen.getByRole("alert").textContent).toBe("Too long");
  });

  it("sets aria-invalid when errored", () => {
    render(<TextareaField id="desc" label="Description" error="Required" />);
    const textarea = screen.getByLabelText("Description") as HTMLTextAreaElement;
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
  });
});

describe("Fieldset", () => {
  it("renders a legend", () => {
    render(
      <Fieldset legend="Preferences">
        <label>
          <input type="checkbox" /> Dark mode
        </label>
      </Fieldset>
    );
    expect(screen.getByText("Preferences")).toBeTruthy();
  });

  it("renders error with role alert", () => {
    render(
      <Fieldset legend="Options" error="Pick at least one">
        <span />
      </Fieldset>
    );
    expect(screen.getByRole("alert").textContent).toBe("Pick at least one");
  });

  it("renders help text", () => {
    render(
      <Fieldset legend="Region" helpText="Select your region.">
        <span />
      </Fieldset>
    );
    expect(screen.getByText("Select your region.")).toBeTruthy();
  });
});

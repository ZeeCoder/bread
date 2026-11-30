import { expect, type Page } from "@playwright/test";

/** An ingredient's weight in its row: a button that opens the weight editor (task 021). */
export const weight = (page: Page, label: string) =>
  page.getByTestId("ingredient").getByRole("button", { name: label, exact: true });

/** The weight editor's sheet, the field in it where the grams are typed, and a flour's name. */
export const editor = (page: Page) => {
  const dialog = page.getByRole("dialog");
  return {
    dialog,
    field: dialog.getByTestId("editor-weight"),
    name: dialog.getByRole("textbox", { name: "Name" }),
  };
};

/** Opens the editor of the `nth` ingredient called `label`, types `grams` and closes it. */
export const setWeight = async (page: Page, label: string, grams: string, nth = 0) => {
  await weight(page, label).nth(nth).click();
  const { dialog, field } = editor(page);
  await field.fill(grams);
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(dialog).toBeHidden();
};

/** Removes the `nth` flour called `label`, from its weight editor (decision 025). */
export const removeFlour = async (page: Page, label: string, nth = 0) => {
  await weight(page, label).nth(nth).click();
  await editor(page)
    .dialog.getByRole("button", { name: `Remove ${label}` })
    .click();
  await expect(editor(page).dialog).toBeHidden();
};

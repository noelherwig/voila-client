---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Show the error of a form field in place of its hint

## Context and Problem Statement

The Spartan default shows the error of a field when the field is invalid and touched. A field
becomes touched when it loses the focus. In the access code form, a click on "Annuleren" therefore
shows "Vul de toegangscode in." above the buttons. The buttons move down, and the browser sends no
click to "Annuleren". How do we keep the buttons of a form in place?

## Decision Drivers

- A click on a button must always work. A new error must not move the buttons.
- A form can show an error after a blur and after a submit. This is the Spartan default.
- The fix must apply to each form without extra code in the form. A rule for each form is easy to
  forget.
- The form must not use more vertical space than the hint already uses.

## Considered Options

- Show the error in place of the hint, in a slot of two lines, in `libs/ui`
- Keep an empty line for the error below the hint
- Replace the hint with the error without a fixed height
- Remove the hint
- Show the error after a delay
- Keep the focus in the field on a click on a cancel button
- Show the errors only after the first submit attempt

## Decision Outcome

Chosen option: "Show the error in place of the hint, in a slot of two lines, in `libs/ui`", because
the buttons do not move and the form uses no extra space. Angular Material, IBM Carbon and MUI also
show the error in place of the hint.

- `hlm-field-description` hides while the field shows its error. It uses the same Spartan state as
  the error: `data-matches-spartan-invalid` on `hlm-field`.
- In a field with an `hlm-field-error`, the hint and the error both have a minimum height of two
  lines (`min-h-[2lh]`). They also have the same line height and the same top margin.
- The form keeps the Spartan default: an error shows after a blur and after a submit.
- The time limit of the demo is the reason for the direct change in `libs/ui`. Normally this change
  goes through a change of the design system.

### Consequences

- Good, because a new error does not move the buttons. A measurement in Chromium, Firefox and WebKit,
  at 1280 and 390 pixels wide, shows no movement.
- Good, because each form gets the fix. A form needs no wrapper and no rule.
- Good, because the form uses no extra space when the hint has two lines.
- Bad, because the user does not see the hint while the error shows. Write the error so that it
  tells the user what to do.
- Bad, because a hint or an error of more than two lines still moves the buttons. Keep each hint and
  each error at two lines or less.
- Bad, because a field with an error and without a hint has no slot. The error then moves the
  buttons. Give each field with an error message a hint.
- Bad, because a hint of one line takes two lines in a field with an error message.
- Bad, because `hlm-field-description` and `hlm-field-error` now differ from the generated code. A
  new run of `pnpm ng g @spartan-ng/cli:ui field` removes the change. Apply the change again after
  each update.
- Bad, because the review and the unit tests do not check `libs/ui`. See
  [ADR-0001](0001-do-not-review-or-unit-test-the-spartan-code-in-libs-ui.md). The integration
  scenarios of the access code check the change in Chromium, Firefox and WebKit.

## Pros and Cons of the Options

### Show the error in place of the hint, in a slot of two lines, in `libs/ui`

- Good, because the components that show the hint and the error also keep their place.
- Good, because Spartan, like shadcn/ui, copies its components into the project to change them.
- Bad, because a Spartan update removes the change.

### Keep an empty line for the error below the hint

- Good, because the hint stays visible.
- Bad, because the empty line moves the buttons further down in each form.

### Replace the hint with the error without a fixed height

- Good, because the form uses no extra space.
- Bad, because the buttons move when the hint and the error have a different height. The hint of
  the access code field has two lines, and the error has one line.

### Remove the hint

- Bad, because the error then adds a line, and the buttons move down.
- Bad, because the user loses the help text.

### Show the error after a delay

- Good, because a fast click finishes before the error appears.
- Bad, because a slow click, a touch or a press-and-hold still fails.
- Bad, because each user sees the error later.

### Keep the focus in the field on a click on a cancel button

- Good, because the change is one attribute: `(mousedown)="$event.preventDefault()"`.
- Bad, because each button below a field needs the same attribute.
- Bad, because the layout still moves when the error appears.

### Show the errors only after the first submit attempt

- Good, because a blur does not change the layout.
- Good, because the W3C and the CMS design systems recommend validation on submit.
- Bad, because signal forms have no submitted state. The app needs its own `ErrorStateMatcher`.

## More Information

- [Angular Material: form field](https://material.angular.dev/components/form-field/overview)
- [IBM Carbon: text input](https://carbondesignsystem.com/components/text-input/usage/)
- [MUI: text field helper text](https://mui.com/material-ui/react-text-field/)
- [Wikimedia T275923: a blur moves the cancel button](https://phabricator.wikimedia.org/T275923)
- [Mozilla Bugzilla 484812: a resized field moves the button](https://bugzilla.mozilla.org/show_bug.cgi?id=484812)

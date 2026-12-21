# Code style

This file contains the rules for the code in `src/`. The process rules are in
[CONTRIBUTING.md](../CONTRIBUTING.md). The test rules are in [testing.md](testing.md).

## Contents

- [Files in `src/app`](#files-in-srcapp)
- [Components](#components)
- [Angular](#angular)
- [Spartan and styling](#spartan-and-styling)
- [Names](#names)
- [Empty line after blocks](#empty-line-after-blocks)
- [Empty lines between class members](#empty-lines-between-class-members)
- [JSDoc](#jsdoc)
- [Prohibited code](#prohibited-code)

## Files in `src/app`

| Code                                  | Location                                       |
| ------------------------------------- | ---------------------------------------------- |
| A function that other files use       | Its own file: `is-late.ts` exports `isLate`    |
| A function that one file uses         | Private in that file                           |
| A type that one file owns             | The file that owns it                          |
| A type of the API contract            | `src/open-api/voila-server.ts`                 |
| A type that crosses a layer           | A type file: `date-range.ts`                   |
| A shared constant                     | `<noun>.ts`                                    |
| A constant that only one file uses    | Private in that file                           |
| A general constant without a domain   | `shared/<noun>.ts`: `shared/week.ts`           |
| A component                           | Its own folder: `shell/shell.ts`               |
| A service or a directive              | Its own file. It is not a plain function file. |
| A guard, an interceptor or a resolver | Its own file, also when only one file uses it  |

- A type starts in the file that owns it. The owner is the file that makes the values of the type.
- An example is `theme-settings.ts`. `ThemeSettings` keeps the theme preference, so the file
  exports `ThemePreference`.
- Other files in the same layer import the type from that file. An example is `ThemeToggle`.
- When a file higher up becomes the owner, move the type up to that file.
- Put a type of the API contract in `src/open-api/voila-server.ts`. The file has the shape of the
  output of openapi-typescript. [ADR-0006](adr/0006-keep-the-api-contract-types-in-src-open-api-in-the-shape-of-openapi-typescript.md)
  records the reasons.
- The file exports a short name for each schema: `Group` for `components['schemas']['Group']`.
  [ADR-0008](adr/0008-export-short-type-names-from-the-api-contract-file.md) records the reasons.
- Import the short name from `@open-api/voila-server`. Do not make an alias in a feature.
- `tests/` imports a type of the API contract from `@open-api/voila-server` with `import type`.
- Give a type its own type file only when it crosses a layer and no file owns it.
- A guard, an interceptor or a resolver goes in the folder of the logic that it uses. An example
  is `loginPageGuard` in `core/auth/`.
- A plain function file exports one function. The function name is the file name in camelCase.
- Each function file has its own spec file.
- Put a private helper function at the bottom of its file, after the exported code. An example
  is `isCsvFile` in `conversation.ts`.
- A type file has the name of its type: `date-range.ts` exports `DateRange`.
- A type file with related types has the name of their common topic.
- A type file exports only types. Do not use a type suffix such as `.types.ts`.
- A constant file can also export the type that comes from the constant: `status.ts` exports
  `STATUS` and `Status`.
- Do not write barrel files (`index.ts`, `export … from`).

The local ESLint rule `local/one-function-per-file` checks the function files, the spec files and
the barrel files. ESLint also blocks a type suffix such as `.types.ts` in a file name. The coverage
check finds a type file from its content, not from its name. Review checks the names of the type
files, if a function is shared, if a type crosses a layer and the place of the private helpers.
Review also checks the place of the guards, the interceptors and the resolvers.

### Placement of components

Put a component as close as possible to the code that uses it. A separate pages layer shows at a
glance which components are pages, and ESLint can check the layers.

| Component                                        | Location                                    |
| ------------------------------------------------ | ------------------------------------------- |
| A page: a component that a route loads           | `pages/<page>/`                             |
| A tab or a sub-page of a page                    | A subfolder in the folder of that page      |
| A component with domain state or domain logic    | `features/<name>/<component>/`              |
| A child component that only one component uses   | A subfolder in the folder of that component |
| A domain component that several pages use        | The folder of its feature                   |
| A component without domain logic that others use | `shared/`                                   |
| A component of the app layout, such as the shell | `core/`                                     |

- A page is thin. It sets the layout and the heading, and it shows feature components.
- A page has no domain state and no domain logic. Put that in a feature component.
- A tab is also a page. The rules for a page also apply to a tab.
- When a second user needs a component, move the component to the folder in the table above.
- Do not put a shared component directly in `pages/` or `features/`. ESLint reads each folder
  there as a page or a feature.
- Do not make type folders such as `components/`, `services/` or `models/`.
- The tree has no fixed depth limit. Review decides when a tree is too deep.

```
pages/deliveries/
└── deliveries.ts|html|spec.ts          heading and <app-delivery-list />
features/delivery/
├── delivery-list/                      the parent: provides the tracker, shows the children
│   ├── delivery-row/                   a child: shows its inputs and emits outputs
│   └── delivery-list.ts|html|spec.ts
├── delivery-api.ts                     the API calls of the feature
└── delivery-tracker.ts                 the state service of the feature
```

ESLint (`no-restricted-imports`) blocks `inject`, signals and `HttpClient` in a page. A page can
use `input()` for route parameters. Review checks the other rules.

## Components

Each component has its own folder with the same name. The folder contains the class, a separate
template file and a unit spec file. It can also contain the folders of its child components.
A page folder can also contain the routes file of the page: `<page>-routes.ts`. A component
folder contains no other files:

```
core/shell/
├── shell.ts
├── shell.html
└── shell.spec.ts
```

- Do not write inline templates. This rule differs from the Angular best-practices guide on
  purpose. All components then have the same layout.
- The unit spec tests the component alone. It tests what the component shows and what it emits.
- A child spec sets the inputs and checks the outputs.
- A parent spec replaces the API service with a fake. It uses the real state service.
- An integration scenario in `tests/integration/` tests the component in the built app. See
  [testing.md](testing.md#tests).
- A component contains only logic for its UI.
- Do not put logic that works without the UI in a component. Examples are a business rule, a
  date calculation and a validation rule.
- Put that logic in the state service of the feature. See [State of a feature](#state-of-a-feature).
- The state service also maps, counts and looks up the data of the feature. Examples are
  `deliveries` with their late status and `lateDeliveryCount` in `DeliveryTracker`.
- Keep that logic private in the service when only the service uses it. An example is
  `isDeliveryLate` in `DeliveryTracker`.
- The spec of the service tests a private function through the public members of the service.
- When other files also use the logic, move it to a plain function in its own file.
- A `computed` signal in a component only derives a display value. An example is
  `triggerIconName` in `ThemeToggle`.
- Keep that display logic private in the component file. The unit spec of the component tests it.
- The source of these rules is the Angular style guide: "Keep components and directives focused
  on presentation".
- A method that only changes the UI of the component can stay in the component. An example is
  `focusMainContent` in `Shell`. The unit spec of the component tests each case.
- Review checks these rules.

ESLint checks the folder, the template file and the spec file (`local/component-folder`,
`component-max-inline-declarations`).

### State of a feature

A feature has a parent component, a service for its state and child components. The logic then
works without the DOM, and the template of the parent shows the data flow. Each parent has its own
state, so no state stays after the parent closes.

| Part                  | Task                                                                     | Example           |
| --------------------- | ------------------------------------------------------------------------ | ----------------- |
| Parent component      | Provides and injects the service. Composes the children.                 | `DeliveryList`    |
| Service of the parent | Loads the data. Keeps the state and its logic, for example the autosave. | `DeliveryTracker` |
| Child component       | Shows its inputs and emits outputs. It injects nothing and has no state. | `DeliveryRow`     |

- A child component can keep state that only changes its own UI, when a library needs it. An
  example is the page state of TanStack Table in `OrderTable`. [ADR-0014](adr/0014-show-the-orders-of-the-order-file-with-tanstack-table.md)
  records the reasons.
- Mark the service with `@Service({ autoProvided: false })`.
- Add the service to `providers` of the parent component. Each parent then has its own instance.
- Only the parent component injects the service.
- The service loads all data of the feature. This includes the data that the user does not
  change, for example the drivers.
- The service combines the data for the children, for example `deliveries` with their late status.
- Keep each writable signal private in the service. Show the state with `computed` or
  `asReadonly()`.
- Model states that exclude each other as one union type with a `status` field. Do not use
  separate booleans for them.
- An example is `OrderFileState` in `Conversation`: no file, a selected file or a rejected file.
  The type makes a selected and rejected file impossible.
- The parent reads the signals and passes their values to the inputs of the children.
- The parent calls the service from the outputs of the children.
- Test the logic in the spec of the service. The spec of the parent tests the wiring.
- Review checks these rules.

### Templates

A template shows the state. The state service of the feature or the component class calculates
that state.

| Code                                                                    | Location                                |
| ----------------------------------------------------------------------- | --------------------------------------- |
| A signal read: `deliveries()`, `deliveryTracker.isLoading()`            | The template                            |
| A pipe: `dueDate \| date: 'EEEE d MMMM y'`                              | The template                            |
| A method call in an event binding: `selectionToggled.emit(delivery.id)` | The template                            |
| A display choice: `delivery.isLate ? 'Late' : 'On time'`                | The template                            |
| A lookup, a count or a filter of feature data: `lateDeliveryCount`      | A `computed` signal in the service      |
| A display value from the state of a component: `triggerIconName`        | A `computed` signal in the component    |
| A conversion of an event value: `$event === 'on'`                       | The method that the event binding calls |

- Do not call a function with arguments in a template. A method call in an event binding is the
  only exception.
- Do not call a method on the result of a call, for example `deliveries().values()`.
- Put lookups, counts and filters of feature data in a `computed` signal in the state service.
- Put a display value in a `computed` signal in the component.
- Let the method of an event binding convert the event value.
- Do not write HTML comments in a template. Put the reason for the markup in an ADR or in the
  component class.

ESLint (`local/template-no-logic`) checks the calls. Review checks the other logic in templates,
for example a comparison, and the HTML comments.

## Angular

- Use standalone components.
- Use signals: `signal`, `computed`, `input()` and `output()`.
- Use `inject()` for dependencies.
- Do not set `changeDetection`. `OnPush` is the default. The app is zoneless.
- Use the built-in control flow: `@if`, `@for` and `@switch`.
- Use self-closing tags.
- Name files with the Angular style guide: `home.ts`, not `home.component.ts`.
- Name a service after its task, without a type suffix: `theme-settings.ts` exports
  `ThemeSettings`. Do not write `theme.service.ts` or `ThemeService`.
- Do not end a class name with `Service`, `Component` or `Directive`: `Shell`, not
  `ShellComponent`.
- Mark a service with `@Service()`. Do not use `@Injectable({ providedIn: 'root' })`.
- Mark the state service of a feature with `@Service({ autoProvided: false })`. See
  [State of a feature](#state-of-a-feature).
- Do not use `window`, `document`, `localStorage` or `matchMedia` directly in components or
  services. Inject them through `DOCUMENT` or an `InjectionToken`. An example is
  `shared/browser-tokens.ts`.
- Write all UI text in Dutch, directly in the templates. This includes `aria-label` and `title`.
  The users of the app are Dutch, and the app needs only one language. A second language later
  needs a translation layer.
- Write the code, the names, the docs and the code comments in English. The STE writing rules do
  not apply to the Dutch UI text. Review checks that text.

ESLint (`angular-eslint`) checks the standalone components, the signals, `inject()`,
`changeDetection`, the control flow, the self-closing tags and `@Service()`. ESLint also checks the
type suffixes in the file names and the class names, and the direct use of the browser APIs. Review
checks the other rules.

## Spartan and styling

- Before you write UI, search the Spartan MCP server and `.claude/skills/spartan`.
- Use a Spartan component when one exists. Write your own markup only when no component exists.
- Add a Spartan component with `pnpm ng g @spartan-ng/cli:ui <name>`. Do not copy code from the
  Spartan documentation.
- Import a helm component as `@spartan-ng/helm/<name>`. ESLint blocks an import path into
  `libs/ui`.
- Use semantic tokens such as `bg-background` and `text-muted-foreground`.
- Do not use raw colors. Do not write `dark:` overrides.
- Change the theme variables in `src/styles.css`.
- Put the layout classes of a component on a root element in its template:
  `<div class="flex flex-col gap-6">`. Do not set `host: { class: … }`. The template then shows
  the full markup of the component. ESLint (`no-restricted-syntax`) checks this.
- The error of a field shows in place of its hint, in a slot of two lines. A new error then does not
  move the buttons of the form.
- Give each field with an `hlm-field-error` an `hlm-field-description`. Keep each hint and each
  error at two lines or less.
- Write each error so that it tells the user what to do. The hint is not visible while the error
  shows.
- A chat input has no hint and no error. Its send button stays disabled while the field is empty.
  An example is `QuestionForm`.
- The Spartan CLI generates the code in `libs/ui`. Change it only on purpose, and keep the Spartan
  conventions there.
- Mark each change in `libs/ui` with a comment that links its ADR. Apply the change again after a
  Spartan update. An example is `hlm-field-error` in
  [ADR-0004](adr/0004-show-the-error-of-a-form-field-in-place-of-its-hint.md).
- The review does not check any code in `libs/ui`, also not a change in it. The review and the
  tests check how the app uses the components. axe and the integration scenarios check the rendered
  components.
- [ADR-0001](adr/0001-do-not-review-or-unit-test-the-spartan-code-in-libs-ui.md) records the
  reasons for this exception.

## Names

Each name tells what it contains and names its subject: `isDeliveryLate`, not `result`, `late` or
`isValid`.

- A function name starts with a verb: `createThemeSettings`.
- A function that converts a value starts with `to`: `toCamelCase`.
- Angular function types (interceptors, guards and resolvers) use the Angular name pattern:
  `errorInterceptor`, `authGuard`.
- A boolean name starts with `is`, `has`, `should` or `can`.
- A name tells the result, not the event: `saveDraft`, not `onSaveClick` or `handleSave`. The only
  exception is the Angular method `handleError`.
- An output name tells what happened, in the past tense: `selectionToggled`, not
  `toggleSelection` or `selectionToggle`. The parent then calls a method with a verb name:
  `(selectionToggled)="deliveryTracker.toggleSelection($event)"`.
- Do not use generic names such as `result`, `data`, `value`, `item`, `temp` or one letter.
- Do not add a `$` suffix to a name, also not to an observable: `deliveries`, not `deliveries$`.
  The name tells what the code gives, not its type.
- A number constant with a measure word ends with its unit: `AXIS_HEIGHT_PX`, not `AXIS_HEIGHT`.
  The measure words are `HEIGHT`, `WIDTH`, `SIZE`, `GAP`, `OFFSET`, `RADIUS`, `DELAY`, `TIMEOUT`,
  `DURATION`, `INTERVAL` and `TTL`.
- The unit suffixes are `_PX`, `_REM`, `_MS`, `_S`, `_MIN`, `_DAYS`, `_PERCENT` and `_BYTES`.
- A page has the name of what the user sees or does, with no suffix: `deliveries`, not
  `deliveries-page`.
- A routes file has a hyphen, not a dot: `delivery-dashboard-routes.ts`. Only the CLI files
  `app.routes.ts` and `app.config.ts` keep the dot.

ESLint (`@typescript-eslint/naming-convention`) checks the boolean prefixes, the event names, the
generic names, the `$` suffix and the unit suffixes. Review checks the other rules.

## Empty line after blocks

Put an empty line after each block statement when a different statement follows:

```ts
if (!isThemePreference(storedPreference)) {
  return 'system';
}

return storedPreference;
```

ESLint (`@stylistic/padding-line-between-statements`) checks and fixes this.

## Empty lines between class members

Put related one-line members together, without an empty line. Examples are the injected
dependencies, the inputs and the private subjects.

- Put one empty line between two groups.
- Put one empty line before and after a member that has more than one line.
- Put one empty line before a member with a comment.

```ts
readonly lateDeliveryCount = input.required<number>();
readonly deliveryCount = input.required<number>();
readonly saveStatus = input.required<SaveStatus>();

readonly retryRequested = output();

protected readonly isSaveFailed = computed(() => this.saveStatus() === 'failed');
```

Review checks this. Prettier keeps the empty lines, and no lint rule checks them.

## JSDoc

Write a JSDoc comment for these items:

- each exported function, class, type and interface
- each public method of an exported class
- each shared test helper in `src/testing` and `tests/fixtures.ts`

These items do not need JSDoc: private helpers, private and protected methods, constructors, spec
files (`*.spec.ts`) and the code in `libs/ui`.

- Start with a summary sentence.
- Add `@param` and `@returns` with a description. Do not put types in the tags.
- Put one empty line between the summary and the tags.

```ts
/**
 * Sets the theme preference. The service then applies and stores it.
 *
 * @param preference The theme that the user chooses.
 */
setPreference(preference: ThemePreference): void {
```

ESLint (`eslint-plugin-jsdoc`) checks this. The fixer of ESLint does not add empty comments.

## Prohibited code

- Do not use `any`. ESLint checks this in the TypeScript code and in the templates.
- Do not use non-null assertions in app code. ESLint checks this in the TypeScript code and in the
  templates.
- Do not write `#` private members. Use the TypeScript `private` keyword. ESLint checks this.
- Do not write inline `eslint-disable` comments.
- Do not write coverage-ignore comments. A lint rule blocks them.
- Do not hardcode the base href or the repository name. CI calculates the Pages paths.

# features

Domain code: one folder for each area. A feature folder contains the components with domain state
or domain logic, and the domain services, types and functions.

ESLint checks these rules:

- A feature can import from its own folder, `core`, `shared` and `libs/ui`.
- A feature cannot import from a different feature or from `pages`.
